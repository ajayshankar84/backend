import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuditLog, AuditLogSchema } from './schemas/audit-log.schema';
import { QuestionBank, QuestionBankSchema } from '../question-bank/schemas/question-bank.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Result, ResultSchema } from '../results/schemas/result.schema';
import { AiUsageLog, AiUsageLogSchema } from '../ai/schemas/ai-usage-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: QuestionBank.name, schema: QuestionBankSchema },
      { name: User.name, schema: UserSchema },
      { name: Result.name, schema: ResultSchema },
      { name: AiUsageLog.name, schema: AiUsageLogSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
