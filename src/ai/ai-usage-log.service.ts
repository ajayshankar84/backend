import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AiUsageLog, AiUsageLogDocument } from './schemas/ai-usage-log.schema';

@Injectable()
export class AiUsageLogService {
  constructor(
    @InjectModel(AiUsageLog.name) private logModel: Model<AiUsageLogDocument>,
  ) {}

  async log(data: {
    userId?: string;
    requestType: string;
    model?: string;
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
    latencyMs: number;
    success: boolean;
    errorMessage?: string;
    topic?: string;
  }): Promise<AiUsageLogDocument> {
    return this.logModel.create(data);
  }

  async getStats() {
    const [totalRequests, failedRequests, avgLatency, requestsByType] = await Promise.all([
      this.logModel.countDocuments(),
      this.logModel.countDocuments({ success: false }),
      this.logModel.aggregate([
        { $group: { _id: null, avgLatency: { $avg: '$latencyMs' } } },
      ]),
      this.logModel.aggregate([
        { $group: { _id: '$requestType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return {
      totalRequests,
      failedRequests,
      successRate: totalRequests > 0 ? Math.round(((totalRequests - failedRequests) / totalRequests) * 100) : 100,
      avgLatency: avgLatency[0]?.avgLatency || 0,
      requestsByType,
    };
  }

  async getRecentLogs(limit = 50): Promise<AiUsageLogDocument[]> {
    return this.logModel.find().sort({ createdAt: -1 }).limit(limit).populate('userId', 'name email');
  }
}
