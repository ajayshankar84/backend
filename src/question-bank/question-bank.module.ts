import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QuestionBankController } from './question-bank.controller';
import { QuestionBankService } from './question-bank.service';
import { QuestionEngineService } from './question-engine.service';
import { QuestionBank, QuestionBankSchema } from './schemas/question-bank.schema';
import { AiModule } from '../ai/ai.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: QuestionBank.name, schema: QuestionBankSchema }]),
    AiModule,
    UsersModule,
  ],
  controllers: [QuestionBankController],
  providers: [QuestionBankService, QuestionEngineService],
  exports: [QuestionBankService, QuestionEngineService],
})
export class QuestionBankModule {}
