import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InterviewSession, InterviewSessionDocument } from './schemas/interview-session.schema';

@Injectable()
export class InterviewSessionService {
  constructor(
    @InjectModel(InterviewSession.name) private sessionModel: Model<InterviewSessionDocument>,
  ) {}

  async create(userId: string, topic: string, mode: string): Promise<InterviewSessionDocument> {
    return this.sessionModel.create({ userId, topic, mode, questions: [], score: 0, grade: '' });
  }

  async findById(sessionId: string): Promise<InterviewSessionDocument> {
    const session = await this.sessionModel.findById(sessionId);
    if (!session) throw new NotFoundException('Interview session not found');
    return session;
  }

  async addQuestionAndAnswer(
    sessionId: string,
    questionText: string,
    userAnswer: string,
    score: number,
    feedback: string,
  ): Promise<InterviewSessionDocument> {
    const session = await this.sessionModel.findById(sessionId);
    if (!session) throw new NotFoundException('Interview session not found');

    session.questions.push({ questionText, userAnswer, score, feedback } as any);

    const totalScore = session.questions.reduce((sum, q) => sum + q.score, 0);
    session.score = totalScore / session.questions.length;

    await session.save();
    return session;
  }

  async completeSession(sessionId: string, grade: string, aiFeedback: string): Promise<InterviewSessionDocument> {
    const session = await this.sessionModel.findById(sessionId);
    if (!session) throw new NotFoundException('Interview session not found');

    session.grade = grade;
    session.aiFeedback = aiFeedback;
    await session.save();
    return session;
  }

  async getUserSessions(userId: string, limit = 20): Promise<InterviewSessionDocument[]> {
    return this.sessionModel.find({ userId }).sort({ createdAt: -1 }).limit(limit);
  }

  async deleteSession(sessionId: string): Promise<void> {
    const result = await this.sessionModel.findByIdAndDelete(sessionId);
    if (!result) throw new NotFoundException('Interview session not found');
  }
}
