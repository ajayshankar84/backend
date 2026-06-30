import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { QuestionBank, QuestionBankDocument } from './schemas/question-bank.schema';
import { AiService } from '../ai/ai.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class QuestionEngineService {
  private readonly logger = new Logger(QuestionEngineService.name);

  constructor(
    @InjectModel(QuestionBank.name) private questionModel: Model<QuestionBankDocument>,
    private aiService: AiService,
    private usersService: UsersService,
  ) {}

  async getQuestion(userId: string, topic: string, type: string, difficulty?: string) {
    const user = await this.usersService.findById(userId);
    const seenIds = user?.seenQuestionIds || [];

    const query: any = {
      topic,
      type,
      _id: { $nin: seenIds },
    };
    if (difficulty) query.difficulty = difficulty;

    let question = await this.questionModel.findOne(query).lean();

    if (question) {
      await this.usersService.addSeenQuestionId(userId, question._id.toString());
      return { question, source: 'database' };
    }

    this.logger.log(`DB miss for topic=${topic}, type=${type}. Falling back to Gemini.`);
    const generated = await this.aiService.generateQuestion(topic, type, difficulty || 'medium');

    const saved = await this.questionModel.create({
      topic,
      subTopic: '',
      questionText: generated.questionText,
      options: generated.options || [],
      correctAnswer: generated.correctAnswer || '',
      modelAnswer: generated.modelAnswer || '',
      difficulty: generated.difficulty || difficulty || 'medium',
      type,
      source: 'ai_generated',
    });

    await this.usersService.addSeenQuestionId(userId, saved._id.toString());
    return { question: saved.toObject(), source: 'ai_generated' };
  }

  async generatePaper(userId: string, topic: string, type: string, count: number) {
    const existingQuestions = await this.questionModel
      .find({ topic, type })
      .limit(count)
      .lean();

    if (existingQuestions.length >= count) {
      return { questions: existingQuestions.slice(0, count), source: 'database' };
    }

    const need = count - existingQuestions.length;
    const generated = await this.aiService.generatePaper(topic, type, need);

    const savedQuestions = await Promise.all(
      generated.map(async (q: any) => {
        const saved = await this.questionModel.create({
          topic,
          subTopic: '',
          questionText: q.questionText,
          options: q.options || [],
          correctAnswer: q.correctAnswer || '',
          modelAnswer: q.modelAnswer || '',
          difficulty: q.difficulty || 'medium',
          type,
          source: 'ai_generated',
        });
        return saved.toObject();
      }),
    );

    const allQuestions = [...existingQuestions, ...savedQuestions];
    return { questions: allQuestions, source: 'hybrid' };
  }
}
