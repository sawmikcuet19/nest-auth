import {
    Injectable,
    ConflictException,
    UnauthorizedException,
    BadRequestException,
    NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { EmailService } from './email.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Response } from 'express';
import { User } from 'src/db/schema';
import { ne } from 'drizzle-orm';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
        private emailService: EmailService,
    ) { }

    async register(dto: RegisterDto) {
        const existingUser = await this.usersService.findByEmail(dto.email);

        if (existingUser) {
            throw new ConflictException('An account with this email already exists');
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const user = await this.usersService.create({
            email: dto.email,
            name: dto.name,
            passwordHash,
            verificationToken,
            verificationTokenExpiresAt,
        });

        void this.emailService.sendVerificationEmail(user.email, verificationToken);

        return {
            message: 'Registration successful, please check your email to verify your account',
        };
    }

    async login(dto: LoginDto, res: Response) {
        const user = await this.usersService.findByEmail(dto.email);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash)

        if (!passwordMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isVerified) {
            throw new UnauthorizedException('Please verify your email before logging in');
        }

        const tokens = await this.generateTokens(user);
        await this.savedRefreshToken(user.id, tokens.refreshToken);
        this.setRefreshTokenCookie(res, tokens.refreshToken);


        return {
            accessToken: tokens.accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };
    }

    async refresh(refreshToken: string, res: Response) {
        if (!refreshToken) {
            throw new UnauthorizedException('No refresh token provided');
        }

        let payload: { sub: string; email: string };
        try {
            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
        } catch {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }

        const user = await this.usersService.findById(payload.sub);

        if (!user || !user.refreshTokenHash) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const isTokenValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
        if (!isTokenValid) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        const tokens = await this.generateTokens(user);
        await this.savedRefreshToken(user.id, tokens.refreshToken);
        this.setRefreshTokenCookie(res, tokens.refreshToken);

        return { accessToken: tokens.accessToken };
    }

    async logout(userId: string, res: Response) {
        await this.usersService.update(userId, { refreshTokenHash: null });
        res.clearCookie('refresh_token');
        return { message: 'Logged out successfully' };
    }

    async forgotPassword(email: string) {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            return {
                message:
                    'If acc with that email exists then the reset link has be sent',
            }
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

        await this.usersService.update(user.id, {
            resetToken,
            resetTokenExpiresAt
        });

        void this.emailService.sendPasswordResetEmail(user.email, resetToken);

        return {
            message:
                'If acc with that email exists then the reset link has be sent',
        }
    }

    async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
        const user = await this.usersService.findByResetToken(token);

        if (!user || !user.resetToken) {
            throw new BadRequestException('Invalid reset token');
        }

        if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < new Date()) {
            throw new BadRequestException('Reset token has expired. Please request a new one');
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);

        await this.usersService.update(user.id, {
            passwordHash,
            resetToken: null,
            resetTokenExpiresAt: null,
        });

        return { message: 'Password reset successfully' };
    }

    async verifyEmail(token: string, res: Response) {
        const user = await this.usersService.findByVerificationToken(token);

        if (!user || !user.verificationToken) {
            throw new BadRequestException("Invalid Varification Token");
        }

        if (
            user.verificationTokenExpiresAt &&
            user.verificationTokenExpiresAt < new Date()
        ) {
            throw new BadRequestException("Varification Token Expired");
        }

        await this.usersService.update(user.id, {
            isVerified: true,
            verificationToken: null,
            verificationTokenExpiresAt: null
        });

        const tokens = await this.generateTokens(user);
        await this.savedRefreshToken(user.id, tokens.refreshToken);
        this.setRefreshTokenCookie(res, tokens.refreshToken);

        return {
            message: 'Email verified successfully. Logged In successful.',
            accessToken: tokens.accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        };
    }

    private async generateTokens(user: User) {
        const payload = { sub: user.id, email: user.email, role: user.role };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(
                payload,
                {
                    secret: this.configService.get('JWT_ACCESS_SECRET'),
                    expiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN'),
                }),
            this.jwtService.signAsync(
                payload,
                {
                    expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN'),
                    secret: this.configService.get('JWT_REFRESH_SECRET'),
                }),
        ]);
        return { accessToken, refreshToken };
    }

    private async savedRefreshToken(userId: string, refreshToken: string) {
        const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
        await this.usersService.update(userId, { refreshTokenHash });
    }

    private setRefreshTokenCookie(res: Response, refreshToken: string) {
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: this.configService.get('NODE_ENV') === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }

}

