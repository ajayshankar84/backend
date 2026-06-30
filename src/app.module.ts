import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { QuestionBankModule } from './question-bank/question-bank.module';
import { PracticeModule } from './practice/practice.module';
import { InterviewSessionModule } from './interview-session/interview-session.module';
import { ChatHistoryModule } from './chat-history/chat-history.module';
import { AiModule } from './ai/ai.module';
import { AdminModule } from './admin/admin.module';
import { ResultsModule } from './results/results.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/interview-app'),
    AuthModule,
    UsersModule,
    QuestionBankModule,
    PracticeModule,
    InterviewSessionModule,
    ChatHistoryModule,
    AiModule,
    AdminModule,
    ResultsModule,
    SeedModule,
  ],
})
export class AppModule {}
