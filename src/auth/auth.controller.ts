import {
    Controller,
    Post,
    Get,
    Body,
    Query,
    Res,
    Req,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiBearerAuth,
    ApiCookieAuth,
} from '@nestjs/swagger';

import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from 'src/common/decorators/public.decorator';
import type { User } from 'src/db/schema';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Throttle } from '@nestjs/throttler';


@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService
    ) { }

    @Public()
    @Post('register')
    @ApiOperation({ summary: 'Register new user' })
    async register(@Body() dto: RegisterDto) {
        return await this.authService.register(dto);
    }

    @Public()
    @Get('verify-email')
    @ApiOperation({ summary: 'Verify email address and auto login' })
    async verifyEmail(
        @Query('token') token: string,
        @Res({ passthrough: true }) res: Response
    ) {
        return await this.authService.verifyEmail(token, res);
    }

    @Throttle({default: {ttl: 60000, limit: 5}})
    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'login and receive access + refresh token' })
    async login(
        @Body() dto: LoginDto,
        @Res({ passthrough: true }) res: Response
    ) {
        return await this.authService.login(dto, res);
    }

    @Public()
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ApiCookieAuth()
    @ApiOperation({ summary: 'Refresh access token using refresh token cookie' })
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const cookies = req.cookies as Record<string, string>;
        const refreshToken = cookies?.refresh_token;
        return this.authService.refresh(refreshToken, res);
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Logout and invalidate refresh token' })
    async logout(
        @CurrentUser() user: User,
        @Res({ passthrough: true }) res: Response,
    ) {
        return this.authService.logout(user.id!, res);
    }

    @Get('me')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get Current Authentication User' })
    async me(
        @CurrentUser() user: User
    ) {
        return await {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            isVerified: user.isVerified,
        };
    }

    @Throttle({default: {ttl: 60000, limit: 3}})
    @Public()
    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Request password reset email' })
    async forgotPassword(@Body() dto: ForgotPasswordDto) {
        return await this.authService.forgotPassword(dto.email);
    }

    @Public()
    @Post('reset-password')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Request password using token' })
    async resetPassword(@Body() dto: ResetPasswordDto) {
        return await this.authService.resetPassword(dto.token, dto.password);
    }
}