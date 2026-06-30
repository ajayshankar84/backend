import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { QuestionBank, QuestionBankDocument } from './schemas/question-bank.schema';
import { AiService } from '../ai/ai.service';
import { UsersService } from '../users/users.service';
import { CreateQuestionDto, UpdateQuestionDto } from '../admin/dto/admin.dto';

@Injectable()
export class QuestionBankService {
  private readonly logger = new Logger(QuestionBankService.name);

  constructor(
    @InjectModel(QuestionBank.name) private questionModel: Model<QuestionBankDocument>,
    private aiService: AiService,
    private usersService: UsersService,
  ) {}

  async findById(id: string): Promise<QuestionBankDocument> {
    const question = await this.questionModel.findById(id);
    if (!question) throw new NotFoundException('Question not found');
    return question;
  }

  async findByCriteria(topic: string, type: string, difficulty?: string): Promise<QuestionBankDocument | null> {
    const query: any = { topic, type };
    if (difficulty) query.difficulty = difficulty;
    return this.questionModel.findOne(query);
  }

  async getUnseenQuestion(userId: string, topic: string, type: string, difficulty?: string): Promise<QuestionBankDocument | null> {
    const user = await this.usersService.findById(userId);
    const seenIds = user?.seenQuestionIds || [];

    const query: any = {
      topic,
      type,
      _id: { $nin: seenIds },
    };
    if (difficulty) query.difficulty = difficulty;

    return this.questionModel.findOne(query);
  }

  async create(dto: CreateQuestionDto): Promise<QuestionBankDocument> {
    return this.questionModel.create({ ...dto, source: 'admin' });
  }

  async createFromAi(data: any): Promise<QuestionBankDocument> {
    return this.questionModel.create({
      topic: data.topic,
      subTopic: data.subTopic || '',
      questionText: data.questionText,
      options: data.options || [],
      correctAnswer: data.correctAnswer || '',
      modelAnswer: data.modelAnswer || '',
      difficulty: data.difficulty || 'medium',
      type: data.type,
      source: 'ai_generated',
    });
  }

  async update(id: string, dto: UpdateQuestionDto): Promise<QuestionBankDocument> {
    const question = await this.questionModel.findByIdAndUpdate(id, dto, { new: true });
    if (!question) throw new NotFoundException('Question not found');
    return question;
  }

  async delete(id: string): Promise<void> {
    const result = await this.questionModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Question not found');
  }

  async findAll(topic?: string, type?: string, page = 1, limit = 20) {
    const query: any = {};
    if (topic) query.topic = topic;
    if (type) query.type = type;

    const skip = (page - 1) * limit;
    const [questions, total] = await Promise.all([
      this.questionModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.questionModel.countDocuments(query),
    ]);
    return { questions, total, page, totalPages: Math.ceil(total / limit) };
  }

  async countByTopic() {
    return this.questionModel.aggregate([
      { $group: { _id: '$topic', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
  }

  async totalCount(): Promise<number> {
    return this.questionModel.countDocuments();
  }
}
