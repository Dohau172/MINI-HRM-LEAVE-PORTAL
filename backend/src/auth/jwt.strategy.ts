import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret-mini-hrm-key-2026',
    });
  }

  async validate(payload: { sub: string; email: string; role: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        contractType: true,
        position: true,
        department: true,
        canApprove: true,
        annualLeaveQuota: true,
        previousYearQuota: true,
        seniorityYears: true,
        isActive: true,
      },
    });

    // FIX BUG-OOD-014: Vô hiệu hóa token ngay lập tức nếu tài khoản bị khóa hoặc bị thay đổi vai trò
    if (!user || !user.isActive || user.role !== payload.role) {
      throw new UnauthorizedException('Phiên đăng nhập đã bị thu hồi do thay đổi phân quyền. Vui lòng đăng nhập lại.');
    }

    return user;
  }
}