import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async onModuleInit() {
    await this.seedDefaults();
  }

  private async seedDefaults() {
    const defaults = [
      { email: 'superadmin@example.com', name: 'Super Admin', role: UserRole.SUPER_ADMIN, password: 'SuperAdmin@123' },
      { email: 'admin@example.com', name: 'Admin', role: UserRole.ADMIN, password: 'Admin@123' },
      { email: 'user@example.com', name: 'Default User', role: UserRole.USER, password: 'User@123' },
    ];

    for (const account of defaults) {
      const exists = await this.userModel.findOne({ email: account.email });
      if (exists) {
        this.logger.log(`Account already exists: ${account.email}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(account.password, 12);
      await this.userModel.create({
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        preferredLanguage: 'en',
        targetExams: [],
      });

      this.logger.log(`Created default account: ${account.email} (${account.role})`);
    }
  }
}
