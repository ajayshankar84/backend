import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InterviewSessionController } from './interview-session.controller';
import { InterviewSessionService } from './interview-session.service';
import { InterviewSession, InterviewSessionSchema } from './schemas/interview-session.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: InterviewSession.name, schema: InterviewSessionSchema }]),
  ],
  controllers: [InterviewSessionController],
  providers: [InterviewSessionService],
  exports: [InterviewSessionService],
})
export class InterviewSessionModule {}
