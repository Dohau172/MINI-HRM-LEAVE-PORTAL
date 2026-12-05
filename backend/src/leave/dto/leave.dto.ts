import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, Length } from 'class-validator';
import { Transform } from 'class-transformer';
import { LeaveType, LeaveUnit } from '@prisma/client';

export class CreateLeaveDto {
  @IsNotEmpty({ message: 'Vui lòng chọn hình thức nghỉ' })
  @IsEnum(LeaveType, { message: 'Hình thức nghỉ không hợp lệ' })
  leaveType: LeaveType;

  @IsNotEmpty({ message: 'Vui lòng chọn đơn vị nghỉ' })
  @IsEnum(LeaveUnit, { message: 'Đơn vị nghỉ không hợp lệ' })
  leaveUnit: LeaveUnit;

  @IsNotEmpty({ message: 'Vui lòng chọn Từ ngày' })
  startDate: string;

  @IsNotEmpty({ message: 'Vui lòng chọn Đến ngày' })
  endDate: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Lý do nghỉ không được để trống' })
  // FIX BUG-005 & BUG-OOD-010: Độ dài 5 - 500 ký tự sau khi trim() theo SRS Bảng 2-3a & URD Bảng 3-1
  @Length(5, 500, { message: 'Lý do nghỉ phép phải có độ dài tối thiểu từ 5 ký tự trở lên (theo FR-05)' })
  reason: string;

  @IsOptional()
  attachmentUrl?: string;
}

export class EditLeaveDto {
  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;

  @IsOptional()
  @IsEnum(LeaveUnit)
  leaveUnit?: LeaveUnit;

  @IsOptional()
  startDate?: string;

  @IsOptional()
  endDate?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Length(5, 500, { message: 'Lý do nghỉ phép phải có độ dài tối thiểu từ 5 ký tự trở lên' })
  reason?: string;

  @IsOptional()
  attachmentUrl?: string;
}

export class RejectLeaveDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Lý do từ chối bắt buộc phải có tối thiểu 10 ký tự trở lên (theo BR-12).' })
  // FIX BUG-007 & BUG-OOD-010: Thông báo tiếng Việt chuẩn ERR-VAL-12 sau khi trim()
  @Length(10, 500, { message: 'Lý do từ chối bắt buộc phải có tối thiểu 10 ký tự trở lên (theo BR-12).' })
  rejectReason: string;
}

export class CalculateDaysDto {
  @IsNotEmpty()
  startDate: string;

  @IsNotEmpty()
  endDate: string;

  @IsOptional()
  @IsEnum(LeaveUnit)
  leaveUnit?: LeaveUnit;
}

export class CreateDelegationDto {
  @IsNotEmpty({ message: 'Vui lòng chọn người nhận ủy quyền' })
  delegateeId: string;

  @IsNotEmpty({ message: 'Vui lòng chọn ngày bắt đầu ủy quyền' })
  startDate: string;

  @IsNotEmpty({ message: 'Vui lòng chọn ngày kết thúc ủy quyền' })
  endDate: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Vui lòng nhập lý do ủy quyền' })
  @Length(5, 500, { message: 'Lý do ủy quyền bắt buộc phải có tối thiểu từ 5 ký tự trở lên' })
  reason: string;
}

export class RequestCancelDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Vui lòng nhập lý do hủy đơn đã duyệt' })
  @Length(5, 500, { message: 'Lý do yêu cầu hủy đơn phải đạt tối thiểu từ 5 ký tự trở lên' })
  cancelReason: string;
}

export class ConfirmCancelDto {
  @IsNotEmpty({ message: 'Vui lòng xác nhận đồng ý hoặc từ chối hủy' })
  @IsBoolean()
  approve: boolean;
}