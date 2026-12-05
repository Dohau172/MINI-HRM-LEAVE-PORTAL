import { LeaveType, LeaveUnit, LeaveStatus, ContractType } from '@prisma/client';
import { isWeekend, addDays, isBefore, isAfter, startOfDay, parseISO, isSameDay } from 'date-fns';

export interface OverlapRange {
  startDate: Date | string;
  endDate: Date | string;
  leaveUnit?: LeaveUnit;
  status: LeaveStatus;
}

export class LeaveRulesUtil {
  /**
   * Làm sạch chuỗi chống Stored XSS (BUG-002) & loại bỏ khoảng trắng thừa (BUG-OOD-010)
   */
  static sanitizeText(input: string): string {
    if (!input) return '';
    return input
      .trim()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  /**
   * BR-05: Tính số ngày làm việc thực tế (loại trừ Thứ 7, Chủ Nhật VÀ Ngày Lễ/Tết quốc gia)
   */
  static calculateWorkingDays(
    startDateInput: Date | string,
    endDateInput: Date | string,
    leaveUnit: LeaveUnit = LeaveUnit.FULL_DAY,
    publicHolidays: Date[] = [],
  ): number {
    const start = startOfDay(typeof startDateInput === 'string' ? parseISO(startDateInput) : startDateInput);
    const end = startOfDay(typeof endDateInput === 'string' ? parseISO(endDateInput) : endDateInput);

    if (isAfter(start, end)) {
      throw new Error('Đến ngày phải lớn hơn hoặc bằng Từ ngày.');
    }

    const isSameDayRange = start.getTime() === end.getTime();
    if (leaveUnit === LeaveUnit.MORNING || leaveUnit === LeaveUnit.AFTERNOON) {
      if (!isSameDayRange) {
        throw new Error('Nghỉ nửa ngày (0.5 ngày) chỉ được áp dụng khi Từ ngày trùng với Đến ngày (trong cùng 1 ngày duy nhất) (theo BR-06).');
      }
      if (isWeekend(start) || this.isPublicHoliday(start, publicHolidays)) {
        return 0;
      }
      return 0.5;
    }

    let current = start;
    let workingDaysCount = 0;
    while (!isAfter(current, end)) {
      const isWk = isWeekend(current);
      const isHol = this.isPublicHoliday(current, publicHolidays);
      if (!isWk && !isHol) {
        workingDaysCount += 1.0;
      }
      current = addDays(current, 1);
    }

    return workingDaysCount;
  }

  static isPublicHoliday(targetDate: Date, publicHolidays: Date[]): boolean {
    const target = startOfDay(targetDate);
    return publicHolidays.some((h) => isSameDay(startOfDay(h), target));
  }

  /**
   * BR-02: Ràng buộc đối với Nhân sự Thử việc (Probationary Constraints)
   */
  static validateProbationConstraint(contractType: ContractType, leaveType: LeaveType): void {
    if (contractType === ContractType.PROBATION && leaveType !== LeaveType.UNPAID) {
      throw new Error(
        'Nhân sự trong thời gian thử việc chỉ được phép tạo đơn "Nghỉ không hưởng lương" (theo BR-02).',
      );
    }
  }

  /**
   * FIX BUG-OOD-015: Kiểm tra trần số ngày tối đa cho các loại phép chế độ theo BLLĐ 2019
   */
  static validateSpecialLeaveMaxDuration(leaveType: LeaveType, workingDays: number): void {
    if (leaveType === LeaveType.WEDDING_BEREAVEMENT && workingDays > 3.0) {
      throw new Error(
        `Nghỉ Cưới / Tang có hưởng lương tối đa 3.0 ngày làm việc theo quy định pháp luật (bạn đang chọn ${workingDays} ngày).`,
      );
    }
    if (leaveType === LeaveType.MATERNITY && workingDays > 180.0) {
      throw new Error(
        `Nghỉ thai sản tối đa 180 ngày làm việc (bạn đang chọn ${workingDays} ngày).`,
      );
    }
    if (leaveType === LeaveType.SICK && workingDays > 30.0) {
      throw new Error(
        `Nghỉ ốm đau hưởng BHXH mỗi đợt tối đa 30.0 ngày làm việc (bạn đang chọn ${workingDays} ngày).`,
      );
    }
  }

  /**
   * BR-07 & BR-07B: Ràng buộc nộp đơn lùi ngày (cho phép lùi <= 3 ngày làm việc) & Khóa kỳ công
   */
  static validateBackdatedAndPayrollLock(
    startDateInput: Date | string,
    referenceDate: Date = new Date(),
    lockedPeriods: { monthYear: string; endDate: Date }[] = [],
    publicHolidays: Date[] = [],
  ): void {
    const start = startOfDay(typeof startDateInput === 'string' ? parseISO(startDateInput) : startDateInput);
    const ref = startOfDay(referenceDate);

    // 1. Kiểm tra không lùi quá 3 ngày làm việc (FIX: đổi >= 3 thành > 3 để cho phép lùi đúng 3 ngày làm việc)
    if (isBefore(start, ref)) {
      let cursor = addDays(ref, -1);
      let pastWorkingDays = 0;

      while (!isBefore(cursor, start)) {
        if (!isWeekend(cursor) && !this.isPublicHoliday(cursor, publicHolidays)) {
          pastWorkingDays += 1;
        }
        cursor = addDays(cursor, -1);
      }

      if (pastWorkingDays > 3) {
        throw new Error('Từ ngày không được lùi về quá khứ quá 3 ngày làm việc (theo BR-07).');
      }
    }

    // 2. Kiểm tra xung đột với kỳ công đã khóa
    for (const locked of lockedPeriods) {
      if (!isAfter(start, startOfDay(locked.endDate))) {
        throw new Error(
          `Khoảng thời gian nghỉ thuộc kỳ tính lương đã khóa sổ (${locked.monthYear}). Hệ thống từ chối ghi nhận (theo BR-07).`,
        );
      }
    }
  }

  /**
   * FIX BUG-001: BR-08 Chứng từ y tế bắt buộc khi nghỉ ốm >= 2.0 ngày làm việc
   */
  static validateMedicalAttachment(leaveType: LeaveType, workingDays: number, attachmentUrl?: string | null): void {
    if (leaveType === LeaveType.SICK && workingDays >= 2.0) {
      if (!attachmentUrl || attachmentUrl.trim() === '') {
        throw new Error(
          'Nghỉ ốm đau từ 2 ngày làm việc trở lên bắt buộc phải đính kèm chứng từ y tế hợp lệ (theo BR-08).',
        );
      }
    }
  }

  /**
   * FIX BUG-010, BUG-OOD-001 & BUG-OOD-008:
   * Kiểm tra quỹ phép năm khả dụng (xét theo ngày nghỉ thực tế startDate/endDate, hỗ trợ tách vắt qua mốc 31/03)
   */
  static validateAnnualLeaveBalance(
    requestedDays: number,
    annualQuota: number,
    usedApprovedDays: number,
    previousYearQuota: number = 0,
    leaveStartDate: Date = new Date(),
    leaveEndDate?: Date,
    leaveUnit: LeaveUnit = LeaveUnit.FULL_DAY,
    publicHolidays: Date[] = [],
  ): { available: number; remaining: number; daysBeforeExpiry: number; daysAfterExpiry: number } {
    const start = startOfDay(leaveStartDate);
    const end = startOfDay(leaveEndDate || leaveStartDate);
    const leaveYear = start.getFullYear();
    const expiryDate = startOfDay(new Date(`${leaveYear}-03-31T00:00:00.000Z`));

    // Đếm số ngày làm việc nằm trước/trong 31/03 vs sau 31/03 (xử lý đơn vắt qua 31/03 - 01/04)
    let daysBeforeExpiry = 0;
    let daysAfterExpiry = 0;

    if (leaveUnit === LeaveUnit.MORNING || leaveUnit === LeaveUnit.AFTERNOON) {
      if (!isAfter(start, expiryDate)) {
        daysBeforeExpiry = requestedDays;
      } else {
        daysAfterExpiry = requestedDays;
      }
    } else {
      let cur = start;
      while (!isAfter(cur, end)) {
        if (!isWeekend(cur) && !this.isPublicHoliday(cur, publicHolidays)) {
          if (!isAfter(cur, expiryDate)) {
            daysBeforeExpiry += 1.0;
          } else {
            daysAfterExpiry += 1.0;
          }
        }
        cur = addDays(cur, 1);
      }
    }

    // Phép tồn cũ chỉ được dùng cho phần ngày nghỉ <= 31/03
    const usableCarryOver = Math.min(previousYearQuota, daysBeforeExpiry);
    const totalGrantedForRequest = annualQuota + usableCarryOver;
    const available = Math.max(0, totalGrantedForRequest - usedApprovedDays);

    if (requestedDays > available) {
      throw new Error(
        `Số ngày xin nghỉ (${requestedDays} ngày) vượt quá số phép năm khả dụng còn lại (${available} ngày) (theo BR-01).`,
      );
    }

    return {
      available,
      remaining: available - requestedDays,
      daysBeforeExpiry,
      daysAfterExpiry,
    };
  }

  /**
   * FIX BUG-003: BR-09 Phân cấp phê duyệt: Đơn >= 3.0 ngày yêu cầu 2 cấp duyệt
   */
  static determineApprovalLevel(workingDays: number): { approvalLevel: number; initialStatus: LeaveStatus } {
    if (workingDays >= 3.0) {
      return { approvalLevel: 2, initialStatus: LeaveStatus.PENDING };
    }
    return { approvalLevel: 1, initialStatus: LeaveStatus.PENDING };
  }

  /**
   * FIX BUG-OOD-004: BR-13 Chống trùng lịch nghỉ cá nhân (cho phép ghép MORNING + AFTERNOON trong cùng 1 ngày)
   */
  static validateOverlapping(
    newStartInput: Date | string,
    newEndInput: Date | string,
    existingRequests: OverlapRange[],
    newLeaveUnit: LeaveUnit = LeaveUnit.FULL_DAY,
  ): void {
    const newStart = startOfDay(typeof newStartInput === 'string' ? parseISO(newStartInput) : newStartInput);
    const newEnd = startOfDay(typeof newEndInput === 'string' ? parseISO(newEndInput) : newEndInput);

    for (const req of existingRequests) {
      if (
        req.status !== LeaveStatus.PENDING &&
        req.status !== LeaveStatus.PENDING_DIRECTOR &&
        req.status !== LeaveStatus.APPROVED
      ) {
        continue;
      }

      const reqStart = startOfDay(typeof req.startDate === 'string' ? parseISO(req.startDate) : req.startDate);
      const reqEnd = startOfDay(typeof req.endDate === 'string' ? parseISO(req.endDate) : req.endDate);

      const hasDateOverlap = !isAfter(newStart, reqEnd) && !isBefore(newEnd, reqStart);
      if (hasDateOverlap) {
        // Nếu cả 2 đơn đều trong cùng 1 ngày duy nhất và khác buổi (MORNING vs AFTERNOON) thì hợp lệ
        const isSingleSameDay =
          isSameDay(newStart, newEnd) &&
          isSameDay(reqStart, reqEnd) &&
          isSameDay(newStart, reqStart);

        const isCompatibleHalfDays =
          isSingleSameDay &&
          req.leaveUnit &&
          ((newLeaveUnit === LeaveUnit.MORNING && req.leaveUnit === LeaveUnit.AFTERNOON) ||
            (newLeaveUnit === LeaveUnit.AFTERNOON && req.leaveUnit === LeaveUnit.MORNING));

        if (!isCompatibleHalfDays) {
          throw new Error(
            `Khoảng thời gian từ ${newStart.toISOString().slice(0, 10)} đến ${newEnd.toISOString().slice(0, 10)} đã trùng lặp với đơn xin nghỉ phép khác của bạn (${reqStart.toISOString().slice(0, 10)} đến ${reqEnd.toISOString().slice(0, 10)}) (theo BR-13).`,
          );
        }
      }
    }
  }

  /**
   * BR-11: Ràng buộc rút đơn hoặc yêu cầu hủy đơn
   */
  static validateCanRecall(status: LeaveStatus): void {
    if (status !== LeaveStatus.PENDING && status !== LeaveStatus.PENDING_DIRECTOR) {
      throw new Error(`Không thể thực hiện thao tác. Đơn đang ở trạng thái ${status} không hợp lệ (theo BR-11).`);
    }
  }

  static validateCanRequestCancel(status: LeaveStatus): void {
    if (status !== LeaveStatus.APPROVED) {
      throw new Error(`Không thể thực hiện thao tác. Đơn đang ở trạng thái ${status} không hợp lệ (theo BR-11).`);
    }
  }

  /**
   * FIX BUG-007 & BUG-OOD-010: BR-12 Lý do bắt buộc khi từ chối đơn (trim() & thông báo chuẩn ERR-VAL-12)
   */
  static validateRejectReason(rejectReason: string): void {
    if (!rejectReason || rejectReason.trim().length < 10) {
      throw new Error('Lý do từ chối bắt buộc phải có tối thiểu 10 ký tự trở lên (theo BR-12).');
    }
  }

  static validateCanModifyOrCancel(status: LeaveStatus): void {
    if (status !== LeaveStatus.PENDING && status !== LeaveStatus.PENDING_DIRECTOR) {
      throw new Error(`Không thể thực hiện thao tác. Đơn đang ở trạng thái ${status} không hợp lệ (theo BR-11).`);
    }
  }
}