import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { QuestionBank, QuestionBankDocument } from '../question-bank/schemas/question-bank.schema';
import { Result, ResultDocument } from '../results/schemas/result.schema';
import { AiUsageLog, AiUsageLogDocument } from '../ai/schemas/ai-usage-log.schema';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLogDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(QuestionBank.name) private questionModel: Model<QuestionBankDocument>,
    @InjectModel(Result.name) private resultModel: Model<ResultDocument>,
    @InjectModel(AiUsageLog.name) private aiUsageLogModel: Model<AiUsageLogDocument>,
  ) {}

  async logAudit(userId: string, action: string, description: string, metadata?: any, ipAddress?: string) {
    return this.auditLogModel.create({ userId, action, description, metadata, ipAddress });
  }

  async getAuditLogs(page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.auditLogModel.find().skip(skip).limit(limit).sort({ createdAt: -1 }).populate('userId', 'name email'),
      this.auditLogModel.countDocuments(),
    ]);
    return { logs, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getQuestions(topic?: string, type?: string, page = 1, limit = 20) {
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

  async createQuestion(dto: CreateQuestionDto) {
    return this.questionModel.create({ ...dto, source: 'admin' });
  }

  async updateQuestion(id: string, dto: UpdateQuestionDto) {
    const question = await this.questionModel.findByIdAndUpdate(id, dto, { new: true });
    if (!question) throw new NotFoundException('Question not found');
    return question;
  }

  async deleteQuestion(id: string) {
    const result = await this.questionModel.findByIdAndDelete(id);
    if (!result) throw new NotFoundException('Question not found');
    return { message: 'Question deleted' };
  }

  async getStats() {
    const [totalUsers, totalQuestions, totalSessions, questionsByTopic, recentResults, aiUsageStats] =
      await Promise.all([
        this.userModel.countDocuments(),
        this.questionModel.countDocuments(),
        this.resultModel.countDocuments(),
        this.questionModel.aggregate([
          { $group: { _id: '$topic', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ]),
        this.resultModel
          .find()
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('userId', 'name email'),
        this.aiUsageLogModel.aggregate([
          { $group: { _id: '$requestType', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    return { totalUsers, totalQuestions, totalSessions, questionsByTopic, recentResults, aiUsageStats };
  }

  async getAllUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.userModel.find().select('-passwordHash').skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.userModel.countDocuments(),
    ]);
    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }

  async updateUserRole(userId: string, role: string) {
    const user = await this.userModel.findByIdAndUpdate(userId, { role }, { new: true });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash, ...result } = user.toObject();
    return result;
  }
}
