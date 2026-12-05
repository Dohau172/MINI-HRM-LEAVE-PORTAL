import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import { LeaveService } from './leave.service';
import {
  CreateLeaveDto,
  EditLeaveDto,
  RejectLeaveDto,
  CalculateDaysDto,
  CreateDelegationDto,
  RequestCancelDto,
  ConfirmCancelDto,
} from './dto/leave.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role, LeaveStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * FIX BUG-OOD-011: Kiểm tra Magic Bytes chữ ký nhị phân thật của file để chặn file giả mạo đuôi
 */
function validateFileMagicBytes(filePath: string, ext: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    if (bytesRead === 0) return false; // Chặn file rỗng 0 KB (TC-FR08-009)

    if (ext === '.pdf') {
      // %PDF- (25 50 44 46 2D)
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    }
    if (ext === '.jpg' || ext === '.jpeg') {
      // FF D8 FF
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (ext === '.png') {
      // 89 50 4E 47 0D 0A 1A 0A
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    }
    if (ext === '.heic' || ext === '.heif') {
      // ISO Base Media File Format: bytes 4..7 là 'ftyp'
      return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    }
    return false;
  } catch {
    return false;
  }
}

const multerConfig = {
  storage: diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}${extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5.0 MB theo BR-08
  },
  fileFilter: (req: any, file: any, cb: any) => {
    // FIX BUG-OOD-011: Hỗ trợ thêm .heic, .heif cho iOS Safari (NFR-01)
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.heic', '.heif'];
    const ext = extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(
        new BadRequestException(
          'Định dạng tệp không hợp lệ! Chỉ chấp nhận .pdf, .jpg, .jpeg, .png, .heic và dung lượng <= 5.0 MB (theo BR-08).',
        ),
        false,
      );
    }
    cb(null, true);
  },
};

@Controller('leave')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveController {
  constructor(
    private readonly leaveService: LeaveService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('balance')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async getBalance(@CurrentUser('id') userId: string) {
    return this.leaveService.getLeaveBalance(userId);
  }

  @Post('calculate-days')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async calculateDays(@Body() dto: CalculateDaysDto) {
    return this.leaveService.calculateDays(dto);
  }

  @Post('request')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async createRequest(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateLeaveDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let attachmentUrl: string | undefined;
    if (file) {
      const ext = extname(file.originalname).toLowerCase();
      if (!validateFileMagicBytes(file.path, ext)) {
        fs.unlinkSync(file.path); // Xóa ngay file giả mạo hoặc rỗng
        throw new BadRequestException(
          'Tệp đính kèm không hợp lệ hoặc bị hỏng chữ ký định dạng (Magic Bytes)! Chỉ chấp nhận chứng từ thật .pdf, .jpg, .png, .heic.',
        );
      }
      attachmentUrl = `/uploads/${file.filename}`;
    }
    return this.leaveService.createRequest(userId, dto, attachmentUrl);
  }

  @Get('my-requests')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async getMyRequests(@CurrentUser('id') userId: string) {
    return this.leaveService.getMyRequests(userId);
  }

  @Put('request/:id')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async editRequest(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: EditLeaveDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let attachmentUrl: string | undefined;
    if (file) {
      const ext = extname(file.originalname).toLowerCase();
      if (!validateFileMagicBytes(file.path, ext)) {
        fs.unlinkSync(file.path);
        throw new BadRequestException('Tệp đính kèm không hợp lệ hoặc bị hỏng chữ ký định dạng!');
      }
      attachmentUrl = `/uploads/${file.filename}`;
    }
    return this.leaveService.editRequest(userId, id, dto, attachmentUrl);
  }

  @Delete('request/:id/recall')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async recallRequest(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.leaveService.recallRequest(userId, id);
  }

  @Delete('request/:id/cancel')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async cancelRequestOld(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.leaveService.recallRequest(userId, id);
  }

  @Post('request/:id/request-cancel')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async requestCancelApproved(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: RequestCancelDto,
  ) {
    return this.leaveService.requestCancelApproved(userId, id, dto);
  }

  // FIX BUG-OOD-006: Cho phép nhân viên thu hồi lại Yêu cầu hủy đơn (CANCEL_REQUESTED -> APPROVED)
  @Patch('request/:id/withdraw-cancel')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async withdrawCancelRequest(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.leaveService.withdrawCancelRequest(userId, id);
  }

  @Get('team-calendar')
  @Roles(Role.EMPLOYEE, Role.MANAGER, Role.DIRECTOR, Role.HR, Role.ADMIN)
  async getTeamCalendar(
    @Query('department') department?: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
  ) {
    const m = month !== undefined ? parseInt(month, 10) : undefined;
    const y = year !== undefined ? parseInt(year, 10) : undefined;
    return this.leaveService.getTeamCalendar(department, m, y);
  }

  // ==========================================
  // CHỨC NĂNG DÀNH CHO QUẢN LÝ / GIÁM ĐỐC (APPROVAL)
  // ==========================================

  @Get('manager/requests')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async getManagerRequests(
    @CurrentUser() user: any,
    @Query('status') status?: LeaveStatus,
  ) {
    return this.leaveService.getManagerRequests(user, status);
  }

  @Patch('manager/request/:id/approve')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async approveRequest(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    return this.leaveService.approveRequest(id, user);
  }

  @Patch('manager/request/:id/reject')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async rejectRequest(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: RejectLeaveDto,
  ) {
    return this.leaveService.rejectRequest(id, user, dto);
  }

  @Patch('manager/request/:id/confirm-cancel')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async confirmCancelRequest(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: ConfirmCancelDto,
  ) {
    return this.leaveService.confirmCancelRequest(id, user, dto);
  }

  // ==========================================
  // ỦY QUYỀN DUYỆT ĐƠN (DELEGATION OF AUTHORITY - DoA)
  // ==========================================

  @Get('delegations')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async getDelegations(@CurrentUser('id') userId: string) {
    return this.leaveService.getDelegations(userId);
  }

  @Post('delegations')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async createDelegation(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDelegationDto,
  ) {
    return this.leaveService.createDelegation(userId, dto);
  }

  @Patch('delegations/:id/revoke')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async revokeDelegation(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.leaveService.revokeDelegation(userId, id);
  }

  @Get('potential-delegatees')
  @Roles(Role.MANAGER, Role.DIRECTOR)
  async getPotentialDelegatees(@CurrentUser() user: any) {
    return this.prisma.user.findMany({
      where: {
        id: { not: user.id },
        isActive: true,
        canApprove: true,
        role: { in: [Role.MANAGER, Role.DIRECTOR] },
      },
      select: {
        id: true,
        fullName: true,
        position: true,
        department: true,
        email: true,
      },
    });
  }
}