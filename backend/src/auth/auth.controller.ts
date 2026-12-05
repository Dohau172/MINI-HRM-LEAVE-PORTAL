import { Body, Controller, Get, HttpException, HttpStatus, Ip, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

// FIX BUG-008: Bộ đếm Rate Limiting chống tấn công Brute-force (tối đa 5 lần thất bại / 60s)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Ip() ip: string) {
    const key = `${ip}_${dto.email?.toLowerCase().trim() || 'unknown'}`;
    const now = Date.now();
    const record = loginAttempts.get(key);

    if (record && now < record.resetAt && record.count >= 5) {
      throw new HttpException(
        'Bạn đã thử đăng nhập sai quá 5 lần. Vui lòng thử lại sau 1 phút (HTTP 429 Too Many Requests).',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    try {
      const result = await this.authService.login(dto);
      loginAttempts.delete(key); // Reset khi đăng nhập thành công
      return result;
    } catch (error) {
      if (!record || now >= record.resetAt) {
        loginAttempts.set(key, { count: 1, resetAt: now + 60_000 });
      } else {
        record.count += 1;
      }
      throw error;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@CurrentUser('id') userId: string) {
    return this.authService.getMe(userId);
  }
}