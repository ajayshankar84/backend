import { Injectable, ConflictException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from '../users/schemas/user.schema';
import { AuthSession, AuthSessionDocument } from './schemas/auth-session.schema';
import { RegisterDto, LoginDto } from '../users/dto/user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(AuthSession.name) private sessionModel: Model<AuthSessionDocument>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      preferredLanguage: dto.preferredLanguage || 'en',
      targetExams: dto.targetExams || [],
    });

    const token = this.generateToken(user);
    await this.createSession(user._id.toString(), token);

    return { token, user: this.sanitizeUser(user) };
  }

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

    const token = this.generateToken(user);
    await this.createSession(user._id.toString(), token, ipAddress, userAgent);

    return { token, user: this.sanitizeUser(user) };
  }

  async logout(token: string): Promise<void> {
    await this.sessionModel.findOneAndUpdate({ token }, { isActive: false });
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    return this.sanitizeUser(user);
  }

  async getActiveSessions(userId: string) {
    return this.sessionModel.find({ userId, isActive: true }).sort({ lastAccessedAt: -1 });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.sessionModel.findByIdAndUpdate(sessionId, { isActive: false });
  }

  async revokeAllSessions(userId: string): Promise<void> {
    await this.sessionModel.updateMany({ userId }, { isActive: false });
  }

  private async createSession(userId: string, token: string, ipAddress?: string, userAgent?: string) {
    return this.sessionModel.create({
      userId,
      token,
      ipAddress: ipAddress || '',
      userAgent: userAgent || '',
      isActive: true,
    });
  }

  private generateToken(user: UserDocument) {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
      targetExams: user.targetExams,
    };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: UserDocument) {
    const { passwordHash, ...result } = user.toObject();
    return result;
  }
}
