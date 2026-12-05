import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateLeaveDto,
  EditLeaveDto,
  RejectLeaveDto,
  CalculateDaysDto,
  CreateDelegationDto,
  RequestCancelDto,
  ConfirmCancelDto,
} from './dto/leave.dto';
import { LeaveRulesUtil } from './leave-rules.util';
import { LeaveStatus, LeaveType, LeaveUnit, Prisma, Role } from '@prisma/client';
import { addDays, isAfter, isBefore, isWeekend, parseISO, startOfDay } from 'date-fns';

@Injectable()
export class LeaveService {
  constructor(private prisma: PrismaService) {}

  /**
   * FR-04 & BR-01: Lấy thông tin số dư quỹ phép cá nhân
   */
  async getLeaveBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        annualLeaveQuota: true,
        previousYearQuota: true,
        contractType: true,
        seniorityYears: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại.');
    }

    const approvedAnnualLeaves = await this.prisma.leaveRequest.findMany({
      where: {
        userId,
        leaveType: LeaveType.ANNUAL,
        status: LeaveStatus.APPROVED,
      },
    });

    const usedDays = approvedAnnualLeaves.reduce((sum, item) => sum + item.workingDays, 0);

    const now = new Date();
    const currentYear = now.getFullYear();
    const expiryDate = new Date(`${currentYear}-03-31T23:59:59.999Z`);
    const isPreviousQuotaValid = now.getTime() <= expiryDate.getTime();

    const totalAvailableGranted =
      user.annualLeaveQuota + (isPreviousQuotaValid ? user.previousYearQuota : 0);
    const remainingDays = Math.max(0, totalAvailableGranted - usedDays);

    return {
      totalQuota: user.annualLeaveQuota,
      previousYearQuota: user.previousYearQuota,
      isPreviousQuotaValid,
      usedDays,
      remainingDays,
      contractType: user.contractType,
      seniorityYears: user.seniorityYears,
    };
  }

  /**
   * Tính toán nhanh số ngày làm việc thực tế (loại trừ Thứ 7, CN và ngày Lễ/Tết - BR-05)
   */
  async calculateDays(dto: CalculateDaysDto) {
    try {
      const holidays = await this.prisma.publicHoliday.findMany({
        select: { date: true },
      });
      const holidayDates = holidays.map((h) => h.date);

      const workingDays = LeaveRulesUtil.calculateWorkingDays(
        dto.startDate,
        dto.endDate,
        dto.leaveUnit || LeaveUnit.FULL_DAY,
        holidayDates,
      );

      return { workingDays };
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  /**
   * FR-05 & BR-01 -> BR-13: Tạo đơn xin nghỉ phép mới
   * FIX BUG-010 (kiểm tra quỹ phép cả đơn nửa ngày) & FIX BUG-OOD-012 (Serializable Transaction chống Race Condition)
   */
  async createRequest(userId: string, dto: CreateLeaveDto, attachmentUrl?: string) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const user = await tx.user.findUnique({
            where: { id: userId },
          });
          if (!user) {
            throw new NotFoundException('Người dùng không tồn tại.');
          }

          // 1. Kiểm tra ràng buộc hợp đồng thử việc (BR-02)
          LeaveRulesUtil.validateProbationConstraint(user.contractType, dto.leaveType);

          // 2. Lấy danh sách kỳ công đã bị khóa & ngày Lễ/Tết
          const [lockedPeriods, holidays] = await Promise.all([
            tx.payrollPeriod.findMany({
              where: { isLocked: true },
              select: { monthYear: true, endDate: true },
            }),
            tx.publicHoliday.findMany({
              select: { date: true },
            }),
          ]);
          const holidayDates = holidays.map((h) => h.date);

          // 3. Kiểm tra nộp đơn lùi ngày (<= 3 ngày làm việc) và khóa kỳ công (BR-07)
          LeaveRulesUtil.validateBackdatedAndPayrollLock(dto.startDate, new Date(), lockedPeriods, holidayDates);

          // 4. Tính số ngày làm việc thực tế (loại trừ T7, CN và Lễ/Tết - BR-05)
          const workingDays = LeaveRulesUtil.calculateWorkingDays(
            dto.startDate,
            dto.endDate,
            dto.leaveUnit,
            holidayDates,
          );

          if (workingDays === 0) {
            throw new BadRequestException(
              'Khoảng thời gian bạn chọn không chứa ngày làm việc nào (rơi vào ngày Lễ/Tết hoặc Thứ 7, Chủ Nhật).',
            );
          }

          // 5. Kiểm tra trần tối đa các loại phép chế độ (FIX BUG-OOD-015)
          LeaveRulesUtil.validateSpecialLeaveMaxDuration(dto.leaveType, workingDays);

          // 6. Kiểm tra quỹ phép năm khả dụng cho TẤT CẢ đơn vị nghỉ (FIX BUG-010 & BUG-OOD-012)
          if (dto.leaveType === LeaveType.ANNUAL) {
            const committedLeaves = await tx.leaveRequest.findMany({
              where: {
                userId,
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
            const committedDays = committedLeaves.reduce((sum, item) => sum + item.workingDays, 0);

            LeaveRulesUtil.validateAnnualLeaveBalance(
              workingDays,
              user.annualLeaveQuota,
              committedDays,
              user.previousYearQuota,
              parseISO(dto.startDate),
              parseISO(dto.endDate),
              dto.leaveUnit,
              holidayDates,
            );
          }

          // 7. Kiểm tra chứng từ y tế cho nghỉ ốm >= 2.0 ngày (FIX BUG-001 - BR-08)
          const finalAttachmentUrl = attachmentUrl || dto.attachmentUrl;
          LeaveRulesUtil.validateMedicalAttachment(dto.leaveType, workingDays, finalAttachmentUrl);

          // 8. Chống trùng lịch nghỉ cá nhân (FIX BUG-OOD-004: cho phép ghép MORNING + AFTERNOON trong cùng ngày)
          const existingLeaves = await tx.leaveRequest.findMany({
            where: {
              userId,
              status: { in: [LeaveStatus.PENDING, LeaveStatus.PENDING_DIRECTOR, LeaveStatus.APPROVED] },
            },
            select: { startDate: true, endDate: true, leaveUnit: true, status: true },
          });
          LeaveRulesUtil.validateOverlapping(dto.startDate, dto.endDate, existingLeaves, dto.leaveUnit);

          // 9. Xác định số cấp duyệt (FIX BUG-003: >= 3.0 ngày cần 2 cấp duyệt)
          const { approvalLevel, initialStatus } = LeaveRulesUtil.determineApprovalLevel(workingDays);

          // 10. Sanitize lý do chống Stored XSS (FIX BUG-002) & tạo đơn mới
          const safeReason = LeaveRulesUtil.sanitizeText(dto.reason);

          const newLeave = await tx.leaveRequest.create({
            data: {
              userId,
              leaveType: dto.leaveType,
              leaveUnit: dto.leaveUnit,
              startDate: new Date(dto.startDate),
              endDate: new Date(dto.endDate),
              workingDays,
              reason: safeReason,
              attachmentUrl: finalAttachmentUrl,
              status: initialStatus,
              approvalLevel,
            },
          });

          return {
            message: 'Tạo đơn xin nghỉ phép thành công!',
            data: newLeave,
          };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  /**
   * FR-06: Xem danh sách đơn của bản thân
   */
  async getMyRequests(userId: string) {
    return this.prisma.leaveRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        approvedBy: {
          select: {
            fullName: true,
            position: true,
          },
        },
      },
    });
  }

  /**
   * FR-06 & BR-11: Chỉnh sửa đơn khi chưa duyệt
   */
  async editRequest(userId: string, requestId: string, dto: EditLeaveDto, attachmentUrl?: string) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền sửa đơn của nhân viên khác.');
    }

    try {
      LeaveRulesUtil.validateCanModifyOrCancel(leave.status);

      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('Người dùng không tồn tại.');

      const startDate = dto.startDate || leave.startDate.toISOString();
      const endDate = dto.endDate || leave.endDate.toISOString();
      const leaveUnit = dto.leaveUnit || leave.leaveUnit;
      const leaveType = dto.leaveType || leave.leaveType;
      const finalAttachment = attachmentUrl || dto.attachmentUrl || leave.attachmentUrl;

      LeaveRulesUtil.validateProbationConstraint(user.contractType, leaveType);

      const [lockedPeriods, holidays] = await Promise.all([
        this.prisma.payrollPeriod.findMany({
          where: { isLocked: true },
          select: { monthYear: true, endDate: true },
        }),
        this.prisma.publicHoliday.findMany({ select: { date: true } }),
      ]);
      const holidayDates = holidays.map((h) => h.date);

      LeaveRulesUtil.validateBackdatedAndPayrollLock(startDate, new Date(), lockedPeriods, holidayDates);

      const workingDays = LeaveRulesUtil.calculateWorkingDays(startDate, endDate, leaveUnit, holidayDates);
      LeaveRulesUtil.validateSpecialLeaveMaxDuration(leaveType, workingDays);

      if (leaveType === LeaveType.ANNUAL) {
        const committedLeaves = await this.prisma.leaveRequest.findMany({
          where: {
            userId,
            id: { not: requestId },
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
        const usedDays = committedLeaves.reduce((sum, item) => sum + item.workingDays, 0);
        LeaveRulesUtil.validateAnnualLeaveBalance(
          workingDays,
          user.annualLeaveQuota,
          usedDays,
          user.previousYearQuota,
          parseISO(startDate),
          parseISO(endDate),
          leaveUnit,
          holidayDates,
        );
      }

      LeaveRulesUtil.validateMedicalAttachment(leaveType, workingDays, finalAttachment);

      const otherLeaves = await this.prisma.leaveRequest.findMany({
        where: {
          userId,
          id: { not: requestId },
          status: { in: [LeaveStatus.PENDING, LeaveStatus.PENDING_DIRECTOR, LeaveStatus.APPROVED] },
        },
        select: { startDate: true, endDate: true, leaveUnit: true, status: true },
      });
      LeaveRulesUtil.validateOverlapping(startDate, endDate, otherLeaves, leaveUnit);

      const { approvalLevel } = LeaveRulesUtil.determineApprovalLevel(workingDays);

      const updated = await this.prisma.leaveRequest.update({
        where: { id: requestId },
        data: {
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          leaveType,
          leaveUnit,
          workingDays,
          reason: dto.reason ? LeaveRulesUtil.sanitizeText(dto.reason) : leave.reason,
          attachmentUrl: finalAttachment,
          approvalLevel,
        },
      });

      return {
        message: 'Cập nhật đơn nghỉ phép thành công!',
        data: updated,
      };
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  /**
   * BR-11: Rút đơn chưa duyệt (Recall)
   */
  async recallRequest(userId: string, requestId: string) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền rút đơn của nhân viên khác.');
    }

    try {
      LeaveRulesUtil.validateCanRecall(leave.status);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    const cancelled = await this.prisma.leaveRequest.update({
      where: { id: requestId },
      data: { status: LeaveStatus.CANCELLED },
    });

    return {
      message: 'Rút đơn xin nghỉ phép thành công!',
      data: cancelled,
    };
  }

  /**
   * FR-09 & BR-11: Yêu cầu hủy đơn đã duyệt (Request Cancel)
   * FIX BUG-OOD-007: Chặn hủy đơn đã diễn ra quá 3 ngày làm việc trong quá khứ
   */
  async requestCancelApproved(userId: string, requestId: string, dto: RequestCancelDto) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền yêu cầu hủy đơn của người khác.');
    }

    try {
      LeaveRulesUtil.validateCanRequestCancel(leave.status);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    // 1. Kiểm tra xem đơn có nằm trong kỳ công đã bị khóa không (BR-07)
    const [lockedPeriods, holidays] = await Promise.all([
      this.prisma.payrollPeriod.findMany({
        where: { isLocked: true },
        select: { monthYear: true, endDate: true },
      }),
      this.prisma.publicHoliday.findMany({ select: { date: true } }),
    ]);
    const holidayDates = holidays.map((h) => h.date);

    for (const locked of lockedPeriods) {
      if (leave.startDate.getTime() <= locked.endDate.getTime()) {
        throw new BadRequestException(
          `Đơn nghỉ phép này thuộc kỳ công đã khóa sổ (${locked.monthYear}). Không thể yêu cầu hủy (theo FR-08 & BR-07).`,
        );
      }
    }

    // 2. FIX BUG-OOD-007: Không cho phép gửi yêu cầu hủy đơn đã kết thúc nghỉ quá 3 ngày làm việc
    const today = startOfDay(new Date());
    const leaveEnd = startOfDay(leave.endDate);
    if (isBefore(leaveEnd, today)) {
      let cursor = addDays(today, -1);
      let pastWorkingDays = 0;
      while (!isBefore(cursor, leaveEnd)) {
        if (!isWeekend(cursor) && !LeaveRulesUtil.isPublicHoliday(cursor, holidayDates)) {
          pastWorkingDays += 1;
        }
        cursor = addDays(cursor, -1);
      }
      if (pastWorkingDays > 3) {
        throw new BadRequestException(
          'Không thể gửi yêu cầu hủy đối với đơn nghỉ phép đã kết thúc quá 3 ngày làm việc trong quá khứ (theo BR-07B & BR-11).',
        );
      }
    }

    const updated = await this.prisma.leaveRequest.update({
      where: { id: requestId },
      data: {
        status: LeaveStatus.CANCEL_REQUESTED,
        cancelReason: LeaveRulesUtil.sanitizeText(dto.cancelReason),
      },
    });

    return {
      message: 'Đã gửi yêu cầu hủy đơn nghỉ phép đến Quản lý phê duyệt.',
      data: updated,
    };
  }

  /**
   * FIX BUG-OOD-006: Nhân viên thu hồi lại Yêu cầu hủy đơn khi Quản lý chưa xử lý (CANCEL_REQUESTED -> APPROVED)
   */
  async withdrawCancelRequest(userId: string, requestId: string) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền thao tác trên đơn của người khác.');
    }

    if (leave.status !== LeaveStatus.CANCEL_REQUESTED) {
      throw new BadRequestException('Chỉ có thể thu hồi yêu cầu hủy khi đơn đang ở trạng thái CHỜ HỦY DUYỆT.');
    }

    const updated = await this.prisma.leaveRequest.update({
      where: { id: requestId },
      data: {
        status: LeaveStatus.APPROVED,
        cancelReason: null,
      },
    });

    return {
      message: 'Đã thu hồi yêu cầu hủy đơn. Đơn nghỉ phép được giữ nguyên trạng thái ĐÃ DUYỆT.',
      data: updated,
    };
  }

  /**
   * FR-07 & FR-12: Quản lý / Giám đốc xem danh sách đơn cần duyệt
   */
  async getManagerRequests(user: any, statusFilter?: LeaveStatus) {
    const whereClause: any = {};
    if (statusFilter && Object.values(LeaveStatus).includes(statusFilter)) {
      whereClause.status = statusFilter;
    }

    if (user.role === Role.MANAGER) {
      const today = startOfDay(new Date());
      const activeDelegations = await this.prisma.delegation.findMany({
        where: {
          delegateeId: user.id,
          isActive: true,
          startDate: { lte: today },
          endDate: { gte: today },
        },
        select: { delegator: { select: { department: true } } },
      });
      const delegatedDepts = activeDelegations.map((d) => d.delegator.department);
      const allowedDepts = Array.from(new Set([user.department, ...delegatedDepts]));

      whereClause.user = {
        department: { in: allowedDepts },
      };
    }

    return this.prisma.leaveRequest.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            department: true,
            position: true,
            contractType: true,
          },
        },
        approvedBy: {
          select: {
            id: true,
            fullName: true,
            position: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * FR-06 & BR-09 & BR-10: Phê duyệt đơn đa cấp và ủy quyền DoA
   * FIX BUG-OOD-009 (chặn duyệt đơn thuộc kỳ công đã khóa), chặn tự duyệt đơn bản thân, chặn DoA tự duyệt cả 2 cấp
   */
  async approveRequest(requestId: string, approver: any) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    // Không cho phép tự duyệt đơn của chính mình
    if (leave.userId === approver.id) {
      throw new ForbiddenException('Bạn không được phép tự phê duyệt đơn xin nghỉ phép của chính mình.');
    }

    // FIX BUG-OOD-009: Chặn phê duyệt đơn có startDate thuộc kỳ công đã khóa sổ
    const lockedPeriods = await this.prisma.payrollPeriod.findMany({
      where: { isLocked: true },
      select: { monthYear: true, endDate: true },
    });
    for (const locked of lockedPeriods) {
      if (leave.startDate.getTime() <= locked.endDate.getTime()) {
        throw new BadRequestException(
          `Không thể phê duyệt! Đơn nghỉ phép thuộc kỳ tính lương đã khóa sổ (${locked.monthYear}) (theo BR-07).`,
        );
      }
    }

    const today = startOfDay(new Date());
    const activeDelegation = await this.prisma.delegation.findFirst({
      where: {
        delegateeId: approver.id,
        isActive: true,
        startDate: { lte: today },
        endDate: { gte: today },
      },
      include: { delegator: true },
    });

    const isDoA = Boolean(activeDelegation);
    const delegationNote = isDoA
      ? `Được phê duyệt bởi ${approver.fullName} theo ủy quyền của ${activeDelegation?.delegator.fullName}`
      : null;

    if (leave.status === LeaveStatus.PENDING) {
      if (leave.approvalLevel === 1) {
        const updated = await this.prisma.leaveRequest.update({
          where: { id: requestId },
          data: {
            status: LeaveStatus.APPROVED,
            approvedById: approver.id,
            isDelegated: isDoA,
            delegationNote,
            rejectReason: null,
          },
        });
        return { message: 'Phê duyệt đơn thành công!', data: updated };
      } else {
        const updated = await this.prisma.leaveRequest.update({
          where: { id: requestId },
          data: {
            status: LeaveStatus.PENDING_DIRECTOR,
            approvedById: approver.id,
            isDelegated: isDoA,
            delegationNote: delegationNote ? `${delegationNote} (Cấp 1)` : 'Đã duyệt Cấp 1, chờ Giám đốc',
          },
        });
        return {
          message: 'Đã phê duyệt Cấp 1. Đơn được chuyển lên Giám đốc bộ phận phê duyệt Cấp 2!',
          data: updated,
        };
      }
    } else if (leave.status === LeaveStatus.PENDING_DIRECTOR) {
      // Chặn người nhận ủy quyền DoA tự duyệt cả Cấp 1 và Cấp 2 trên cùng 1 đơn (SRS Mục 2.9 Câu 2)
      if (leave.approvedById === approver.id) {
        throw new ForbiddenException(
          'Người nhận ủy quyền không được tự phê duyệt cả 2 cấp trên cùng một đơn nghỉ phép (ERR-DOA-02).',
        );
      }

      const updated = await this.prisma.leaveRequest.update({
        where: { id: requestId },
        data: {
          status: LeaveStatus.APPROVED,
          approvedById: approver.id,
          isDelegated: isDoA,
          delegationNote: delegationNote ? `${delegationNote} (Cấp 2)` : 'Giám đốc đã phê duyệt Cấp 2',
          rejectReason: null,
        },
      });
      return { message: 'Giám đốc đã phê duyệt Cấp 2 thành công!', data: updated };
    } else {
      throw new BadRequestException('Đơn không ở trạng thái chờ duyệt.');
    }
  }

  /**
   * BR-12: Từ chối đơn (Bắt buộc lý do >= 10 ký tự & sanitize chống XSS)
   */
  async rejectRequest(requestId: string, approver: any, dto: RejectLeaveDto) {
    try {
      LeaveRulesUtil.validateRejectReason(dto.rejectReason);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }

    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.status !== LeaveStatus.PENDING && leave.status !== LeaveStatus.PENDING_DIRECTOR) {
      throw new BadRequestException('Chỉ có thể từ chối các đơn đang ở trạng thái CHỜ DUYỆT.');
    }

    // FIX BUG-OOD-009: Chặn từ chối đơn thuộc kỳ công đã khóa sổ
    const lockedPeriods = await this.prisma.payrollPeriod.findMany({
      where: { isLocked: true },
      select: { monthYear: true, endDate: true },
    });
    for (const locked of lockedPeriods) {
      if (leave.startDate.getTime() <= locked.endDate.getTime()) {
        throw new BadRequestException(
          `Không thể thao tác! Đơn nghỉ phép thuộc kỳ tính lương đã khóa sổ (${locked.monthYear}).`,
        );
      }
    }

    const updated = await this.prisma.leaveRequest.update({
      where: { id: requestId },
      data: {
        status: LeaveStatus.REJECTED,
        approvedById: approver.id,
        rejectReason: LeaveRulesUtil.sanitizeText(dto.rejectReason),
      },
    });

    return {
      message: 'Đã từ chối đơn xin nghỉ phép.',
      data: updated,
    };
  }

  /**
   * Xác nhận yêu cầu hủy đơn đã duyệt
   */
  async confirmCancelRequest(requestId: string, approver: any, dto: ConfirmCancelDto) {
    const leave = await this.prisma.leaveRequest.findUnique({
      where: { id: requestId },
    });

    if (!leave) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (leave.status !== LeaveStatus.CANCEL_REQUESTED) {
      throw new BadRequestException('Đơn này không có yêu cầu hủy nào đang chờ duyệt.');
    }

    if (dto.approve) {
      const updated = await this.prisma.leaveRequest.update({
        where: { id: requestId },
        data: {
          status: LeaveStatus.CANCELLED,
          cancelReason: `Đã được quản lý ${approver.fullName} xác nhận hủy. Lý do hủy: ${leave.cancelReason}`,
        },
      });
      return { message: 'Đã chấp thuận hủy đơn và hoàn trả số ngày phép!', data: updated };
    } else {
      const updated = await this.prisma.leaveRequest.update({
        where: { id: requestId },
        data: {
          status: LeaveStatus.APPROVED,
          cancelReason: `Quản lý từ chối yêu cầu hủy. Lý do hủy ban đầu: ${leave.cancelReason}`,
        },
      });
      return { message: 'Đã bác bỏ yêu cầu hủy đơn. Đơn được duy trì trạng thái Đã duyệt.', data: updated };
    }
  }

  /**
   * FR-11: Lịch phòng ban trực quan (Team Visual Calendar)
   */
  async getTeamCalendar(department?: string, month?: number, year?: number) {
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month !== undefined ? month : new Date().getMonth();

    const startOfMonth = new Date(Date.UTC(targetYear, targetMonth, 1));
    const endOfMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0, 23, 59, 59, 999));

    const holidays = await this.prisma.publicHoliday.findMany({
      where: {
        date: { gte: startOfMonth, lte: endOfMonth },
      },
    });

    const whereLeaves: any = {
      status: { in: [LeaveStatus.APPROVED, LeaveStatus.PENDING, LeaveStatus.PENDING_DIRECTOR] },
      OR: [
        { startDate: { gte: startOfMonth, lte: endOfMonth } },
        { endDate: { gte: startOfMonth, lte: endOfMonth } },
        { startDate: { lte: startOfMonth }, endDate: { gte: endOfMonth } },
      ],
    };

    if (department && department !== 'ALL') {
      whereLeaves.user = { department };
    }

    const leaves = await this.prisma.leaveRequest.findMany({
      where: whereLeaves,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            department: true,
            position: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    });

    return {
      holidays,
      leaves,
      range: {
        start: startOfMonth,
        end: endOfMonth,
      },
    };
  }

  /**
   * FR-06 & BR-10: Quản lý Ủy quyền Duyệt đơn (DoA)
   * FIX BUG-OOD-002 (chặn ủy quyền vòng tròn A -> B -> A) & FIX BUG-OOD-003 (chặn ủy quyền cho người đang nghỉ APPROVED)
   */
  async getDelegations(userId: string) {
    return this.prisma.delegation.findMany({
      where: {
        OR: [{ delegatorId: userId }, { delegateeId: userId }],
      },
      include: {
        delegator: { select: { fullName: true, position: true, department: true } },
        delegatee: { select: { fullName: true, position: true, department: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createDelegation(delegatorId: string, dto: CreateDelegationDto) {
    if (delegatorId === dto.delegateeId) {
      throw new BadRequestException('Người nhận ủy quyền không được trùng với người ủy quyền (ERR-DOA-01).');
    }

    const start = startOfDay(parseISO(dto.startDate));
    const end = startOfDay(parseISO(dto.endDate));
    const today = startOfDay(new Date());

    if (isBefore(start, today)) {
      throw new BadRequestException('Ngày bắt đầu ủy quyền (startDate) phải lớn hơn hoặc bằng ngày hiện tại.');
    }

    if (isAfter(start, end)) {
      throw new BadRequestException('Đến ngày phải lớn hơn hoặc bằng Từ ngày.');
    }

    const delegatee = await this.prisma.user.findUnique({
      where: { id: dto.delegateeId },
    });
    if (!delegatee || !delegatee.isActive || !delegatee.canApprove) {
      throw new NotFoundException('Người nhận ủy quyền không tồn tại hoặc không có thẩm quyền phê duyệt.');
    }

    // 1. FIX BUG-OOD-002: Chặn ủy quyền vòng tròn (Circular Delegation: B đã ủy quyền ngược cho A trong khoảng thời gian giao thoa)
    const reverseDelegation = await this.prisma.delegation.findFirst({
      where: {
        delegatorId: dto.delegateeId,
        delegateeId: delegatorId,
        isActive: true,
        startDate: { lte: end },
        endDate: { gte: start },
      },
    });
    if (reverseDelegation) {
      throw new BadRequestException(
        `Phát hiện xung đột ủy quyền vòng tròn (Circular Delegation - ERR-DOA-03): ${delegatee.fullName} đang thiết lập ủy quyền ngược lại cho bạn trong khoảng thời gian này.`,
      );
    }

    // 2. FIX BUG-OOD-003: Kiểm tra người nhận ủy quyền có đang có đơn nghỉ phép APPROVED trùng khoảng thời gian này không
    const overlappingApprovedLeave = await this.prisma.leaveRequest.findFirst({
      where: {
        userId: dto.delegateeId,
        status: LeaveStatus.APPROVED,
        startDate: { lte: end },
        endDate: { gte: start },
      },
    });
    if (overlappingApprovedLeave) {
      throw new BadRequestException(
        `Người nhận ủy quyền (${delegatee.fullName}) đang có lịch nghỉ phép đã duyệt trùng với khoảng thời gian ủy quyền này. Vui lòng chọn nhân sự khác.`,
      );
    }

    const delegation = await this.prisma.delegation.create({
      data: {
        delegatorId,
        delegateeId: dto.delegateeId,
        startDate: start,
        endDate: end,
        reason: LeaveRulesUtil.sanitizeText(dto.reason),
        isActive: true,
      },
      include: {
        delegatee: { select: { fullName: true, email: true } },
      },
    });

    return {
      message: `Đã thiết lập ủy quyền duyệt đơn thành công cho ${delegatee.fullName}!`,
      data: delegation,
    };
  }

  async revokeDelegation(delegatorId: string, delegationId: string) {
    const delegation = await this.prisma.delegation.findUnique({
      where: { id: delegationId },
    });

    if (!delegation) {
      throw new NotFoundException('Dữ liệu yêu cầu không tồn tại hoặc đã bị xóa.');
    }

    if (delegation.delegatorId !== delegatorId) {
      throw new ForbiddenException('Bạn không có quyền thu hồi ủy quyền này.');
    }

    const updated = await this.prisma.delegation.update({
      where: { id: delegationId },
      data: { isActive: false },
    });

    return {
      message: 'Đã thu hồi ủy quyền duyệt đơn thành công.',
      data: updated,
    };
  }
}