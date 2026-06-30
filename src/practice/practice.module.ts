import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PracticeController } from './practice.controller';
import { PracticeService } from './practice.service';
import { ExamPaper, ExamPaperSchema } from './schemas/exam-paper.schema';
import { QuestionBank, QuestionBankSchema } from '../question-bank/schemas/question-bank.schema';
import { QuestionBankModule } from '../question-bank/question-bank.module';
import { AiModule } from '../ai/ai.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ExamPaper.name, schema: ExamPaperSchema },
      { name: QuestionBank.name, schema: QuestionBankSchema },
    ]),
    QuestionBankModule,
    AiModule,
    UsersModule,
  ],
  controllers: [PracticeController],
  providers: [PracticeService],
  exports: [PracticeService],
})
export class PracticeModule {}
