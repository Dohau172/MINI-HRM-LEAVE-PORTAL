import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdjustQuotaDto,
  CreateHolidayDto,
  CreateUserDto,
  LockPayrollPeriodDto,
  UpdateSsoConfigDto,
  UpdateUserRoleContractDto,
} from './dto/admin.dto';
import { ContractType, LeaveStatus, LeaveType, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { LeaveRulesUtil } from '../leave/leave-rules.util';
import { startOfDay } from 'date-fns';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  private ssoConfig = {
    googleEnabled: true,
    googleClientId: 'mini-hrm-enterprise-sso.apps.googleusercontent.com',
    microsoftEnabled: true,
    microsoftTenantId: 'mini-hrm-msft-azure-ad-tenant-882942',
    enforceMfa: true,
    lastUpdatedBy: 'itadmin@company.vn',
    lastUpdatedAt: new Date().toISOString(),
    systemHealth: {
      dbStatus: 'CONNECTED (PostgreSQL: mini_hrm_leave)',
      uptime: '99.98%',
      auditTrailStatus: 'TAMPER_PROOF_ACTIVE (Bất biến)',
      activeSessions: 7,
    },
  };

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        contractType: true,
        position: true,
        department: true,
        canApprove: true,
        annualLeaveQuota: true,
        previousYearQuota: true,
        seniorityYears: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: [{ department: 'asc' }, { fullName: 'asc' }],
    });
  }

  async createUser(dto: CreateUserDto, adminId: string, ipAddress?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      throw new BadRequestException('Email này đã tồn tại trong hệ thống.');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email: dto.email.toLowerCase().trim(),
        password: hashedPassword,
        role: dto.role,
        contractType: dto.contractType || ContractType.OFFICIAL,
        position: dto.position.trim(),
        department: dto.department.trim(),
        canApprove: dto.role === Role.MANAGER || dto.role === Role.DIRECTOR,
        annualLeaveQuota:
          dto.annualLeaveQuota !== undefined
            ? dto.annualLeaveQuota
            : dto.contractType === ContractType.PROBATION
            ? 0.0
            : 12.0,
        seniorityYears: dto.seniorityYears !== undefined ? dto.seniorityYears : 0,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        contractType: true,
        position: true,
        department: true,
        annualLeaveQuota: true,
        seniorityYears: true,
        createdAt: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        targetUserId: user.id,
        action: 'PROVISION_USER',
        oldValue: 'NONE',
        newValue: `${user.role} (${user.department}) - ${user.contractType}`,
        reason: `Cấp phát tài khoản gốc bởi IT Admin cho ${user.fullName}`,
        ipAddress: ipAddress || '127.0.0.1',
      },
    });

    return {
      message: `Cấp phát tài khoản cho ${user.fullName} (${user.email}) thành công!`,
      user,
    };
  }

  /**
   * FIX BUG-OOD-013: Kiểm tra bước nhảy 0.5 ngày & chặn giảm quỹ phép thấp hơn (usedDays + pendingDays)
   */
  async adjustQuota(adminId: string, targetUserId: string, dto: AdjustQuotaDto, ipAddress?: string) {
    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (!Number.isInteger(dto.newQuota * 2)) {
      throw new BadRequestException('Số ngày phép điều chỉnh phải tuân theo bước nhảy 0.5 ngày (VD: 12.0, 12.5).');
    }

    // Tính tổng số ngày phép năm đã dùng + đang chờ duyệt
    const activeAnnualLeaves = await this.prisma.leaveRequest.findMany({
      where: {
        userId: targetUserId,
        leaveType: LeaveType.ANNUAL,
        status: {
          in: [
            LeaveStatus.APPROVED,
            LeaveStatus.PENDING,
            LeaveStatus.PENDING_DIRECTOR,
            LeaveStatus.CANCEL_REQUESTED,
          ],
        },
      },
    });
    const usedAndPendingDays = activeAnnualLeaves.reduce((sum, l) => sum + l.workingDays, 0);

    if (dto.newQuota < usedAndPendingDays) {
      throw new BadRequestException(
        `Không thể giảm quỹ phép xuống ${dto.newQuota} ngày vì nhân sự đã sử dụng hoặc đang chờ duyệt ${usedAndPendingDays} ngày phép năm. Vui lòng xử lý các đơn chờ duyệt trước.`,
      );
    }

    const oldValue = targetUser.annualLeaveQuota.toString();
    const newValue = dto.newQuota.toString();

    const [updatedUser, log] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: targetUserId },
        data: { annualLeaveQuota: dto.newQuota },
      }),
      this.prisma.auditLog.create({
        data: {
          adminId,
          targetUserId,
          action: 'ADJUST_QUOTA',
          oldValue,
          newValue,
          reason: LeaveRulesUtil.sanitizeText(dto.reason),
          ipAddress: ipAddress || '127.0.0.1',
        },
      }),
    ]);

    return {
      message: `Điều chỉnh quỹ phép cho ${targetUser.fullName} thành công (${oldValue} -> ${newValue})!`,
      user: updatedUser,
      auditLog: log,
    };
  }

  /**
   * FIX BUG-OOD-014: Đồng bộ cập nhật canApprove & tự động thu hồi DoA khi hạ quyền MANAGER/DIRECTOR
   */
  async updateUser(adminId: string, targetUserId: string, dto: UpdateUserRoleContractDto, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');

    const nextRole = dto.role || user.role;
    const nextCanApprove = nextRole === Role.MANAGER || nextRole === Role.DIRECTOR;

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: {
        role: nextRole,
        canApprove: nextCanApprove,
        contractType: dto.contractType || user.contractType,
        position: dto.position || user.position,
        department: dto.department || user.department,
        seniorityYears: dto.seniorityYears !== undefined ? dto.seniorityYears : user.seniorityYears,
      },
    });

    // Nếu người dùng bị thu hồi quyền phê duyệt -> Vô hiệu hóa toàn bộ DoA liên quan
    if (!nextCanApprove) {
      await this.prisma.delegation.updateMany({
        where: {
          OR: [{ delegatorId: targetUserId }, { delegateeId: targetUserId }],
          isActive: true,
        },
        data: { isActive: false },
      });
    }

    if (dto.contractType && dto.contractType !== user.contractType) {
      await this.prisma.auditLog.create({
        data: {
          adminId,
          targetUserId,
          action: 'CHANGE_CONTRACT_TYPE',
          oldValue: user.contractType,
          newValue: dto.contractType,
          reason: 'Cập nhật phân loại hợp đồng nhân sự từ Cổng Quản trị',
          ipAddress: ipAddress || '127.0.0.1',
        },
      });
    }

    if (dto.role && dto.role !== user.role) {
      await this.prisma.auditLog.create({
        data: {
          adminId,
          targetUserId,
          action: 'CHANGE_ROLE',
          oldValue: user.role,
          newValue: dto.role,
          reason: 'Cập nhật vai trò hệ thống từ Cổng Quản trị',
          ipAddress: ipAddress || '127.0.0.1',
        },
      });
    }

    return {
      message: 'Cập nhật thông tin nhân sự thành công!',
      user: updated,
    };
  }

  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      include: {
        admin: {
          select: { fullName: true, email: true, role: true },
        },
        targetUser: {
          select: { fullName: true, email: true, department: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getHolidays() {
    return this.prisma.publicHoliday.findMany({
      orderBy: { date: 'asc' },
    });
  }

  /**
   * FIX BUG-OOD-005: Khi HR thêm ngày Lễ mới -> Tự động tính lại workingDays của các đơn đang hiệu lực chứa ngày lễ này
   */
  async createHoliday(dto: CreateHolidayDto) {
    const holidayDate = new Date(dto.date);
    const existing = await this.prisma.publicHoliday.findFirst({
      where: { date: holidayDate },
    });
    if (existing) {
      throw new BadRequestException('Ngày Lễ này đã tồn tại trong hệ thống.');
    }

    const created = await this.prisma.publicHoliday.create({
      data: {
        name: dto.name.trim(),
        date: holidayDate,
        description: dto.description?.trim(),
      },
    });

    await this.recalculateAffectedLeaves(holidayDate);
    return created;
  }

  async deleteHoliday(id: string) {
    const holiday = await this.prisma.publicHoliday.findUnique({ where: { id } });
    if (!holiday) throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');

    const deleted = await this.prisma.publicHoliday.delete({
      where: { id },
    });

    await this.recalculateAffectedLeaves(holiday.date);
    return deleted;
  }

  private async recalculateAffectedLeaves(targetHolidayDate: Date) {
    const allHolidays = await this.prisma.publicHoliday.findMany({ select: { date: true } });
    const holidayDates = allHolidays.map((h) => h.date);

    const affectedLeaves = await this.prisma.leaveRequest.findMany({
      where: {
        status: { in: [LeaveStatus.APPROVED, LeaveStatus.PENDING, LeaveStatus.PENDING_DIRECTOR] },
        startDate: { lte: targetHolidayDate },
        endDate: { gte: targetHolidayDate },
      },
    });

    for (const leave of affectedLeaves) {
      const recalculatedDays = LeaveRulesUtil.calculateWorkingDays(
        leave.startDate,
        leave.endDate,
        leave.leaveUnit,
        holidayDates,
      );
      if (recalculatedDays !== leave.workingDays) {
        await this.prisma.leaveRequest.update({
          where: { id: leave.id },
          data: { workingDays: recalculatedDays },
        });
      }
    }
  }

  async getPayrollPeriods() {
    return this.prisma.payrollPeriod.findMany({
      orderBy: { startDate: 'desc' },
    });
  }

  /**
   * FIX BUG-OOD-009: Chặn khóa sổ kỳ công nếu vẫn còn đơn PENDING / PENDING_DIRECTOR / CANCEL_REQUESTED tồn đọng trong kỳ
   */
  async lockPayrollPeriod(adminEmail: string, dto: LockPayrollPeriodDto) {
    const [m, y] = dto.monthYear.split('/').map(Number);
    const startMonth = m === 1 ? 12 : m - 1;
    const startYear = m === 1 ? y - 1 : y;
    const startDate = new Date(`${startYear}-${String(startMonth).padStart(2, '0')}-26T00:00:00.000Z`);
    const endDate = new Date(`${y}-${String(m).padStart(2, '0')}-25T23:59:59.999Z`);

    const pendingInPeriod = await this.prisma.leaveRequest.count({
      where: {
        status: { in: [LeaveStatus.PENDING, LeaveStatus.PENDING_DIRECTOR, LeaveStatus.CANCEL_REQUESTED] },
        startDate: { lte: endDate },
      },
    });

    if (pendingInPeriod > 0) {
      throw new BadRequestException(
        `Không thể khóa sổ kỳ ${dto.monthYear} vì vẫn còn ${pendingInPeriod} đơn nghỉ phép đang ở trạng thái Chờ duyệt / Chờ hủy trong kỳ. Vui lòng yêu cầu Quản lý xử lý dứt điểm trước khi chốt sổ.`,
      );
    }

    let period = await this.prisma.payrollPeriod.findUnique({
      where: { monthYear: dto.monthYear },
    });

    if (!period) {
      period = await this.prisma.payrollPeriod.create({
        data: {
          monthYear: dto.monthYear,
          startDate,
          endDate,
          isLocked: true,
          lockedAt: new Date(),
          lockedBy: adminEmail,
        },
      });
    } else {
      period = await this.prisma.payrollPeriod.update({
        where: { id: period.id },
        data: {
          isLocked: true,
          lockedAt: new Date(),
          lockedBy: adminEmail,
        },
      });
    }

    return {
      message: `Đã khóa sổ thành công kỳ tính lương ${dto.monthYear}! Mọi hành vi nộp đơn lùi ngày trước mốc này sẽ bị chặn.`,
      period,
    };
  }

  async unlockPayrollPeriod(id: string) {
    const period = await this.prisma.payrollPeriod.update({
      where: { id },
      data: {
        isLocked: false,
        lockedAt: null,
        lockedBy: null,
      },
    });
    return {
      message: `Đã mở khóa kỳ tính lương ${period.monthYear}.`,
      period,
    };
  }

  async getPayrollSummary(monthYear: string = '10/2026') {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        department: true,
        position: true,
        contractType: true,
        annualLeaveQuota: true,
      },
      orderBy: [{ department: 'asc' }, { fullName: 'asc' }],
    });

    const [m, y] = monthYear.split('/').map(Number);
    const startMonth = m === 1 ? 12 : m - 1;
    const startYear = m === 1 ? y - 1 : y;

    const startDate = new Date(`${startYear}-${String(startMonth).padStart(2, '0')}-26T00:00:00.000Z`);
    const endDate = new Date(`${y}-${String(m).padStart(2, '0')}-25T23:59:59.999Z`);

    const approvedLeaves = await this.prisma.leaveRequest.findMany({
      where: {
        status: LeaveStatus.APPROVED,
        startDate: { gte: startDate, lte: endDate },
      },
    });

    const summary = users.map((user) => {
      const userLeaves = approvedLeaves.filter((l) => l.userId === user.id);

      const paidAnnualDays = userLeaves
        .filter((l) => l.leaveType === LeaveType.ANNUAL)
        .reduce((sum, l) => sum + l.workingDays, 0);

      const unpaidDays = userLeaves
        .filter((l) => l.leaveType === LeaveType.UNPAID)
        .reduce((sum, l) => sum + l.workingDays, 0);

      const sickDays = userLeaves
        .filter((l) => l.leaveType === LeaveType.SICK)
        .reduce((sum, l) => sum + l.workingDays, 0);

      const otherPaidDays = userLeaves
        .filter((l) => l.leaveType === LeaveType.WEDDING_BEREAVEMENT || l.leaveType === LeaveType.MATERNITY)
        .reduce((sum, l) => sum + l.workingDays, 0);

      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        department: user.department,
        position: user.position,
        contractType: user.contractType,
        standardWorkingDays: 22,
        paidAnnualDays,
        unpaidDays,
        sickDays,
        otherPaidDays,
        totalAbsenceDays: paidAnnualDays + unpaidDays + sickDays + otherPaidDays,
        actualWorkingDays: Math.max(0, 22 - (paidAnnualDays + unpaidDays + sickDays + otherPaidDays)),
      };
    });

    return {
      monthYear,
      periodRange: {
        startDate: startDate.toISOString().slice(0, 10),
        endDate: endDate.toISOString().slice(0, 10),
      },
      summary,
    };
  }

  async getSsoConfig() {
    return this.ssoConfig;
  }

  async updateSsoConfig(dto: UpdateSsoConfigDto, adminEmail: string) {
    this.ssoConfig = {
      ...this.ssoConfig,
      ...dto,
      lastUpdatedBy: adminEmail,
      lastUpdatedAt: new Date().toISOString(),
    };

    return {
      message: 'Cập nhật cấu hình SSO & Bảo mật hệ thống thành công!',
      config: this.ssoConfig,
    };
  }
}