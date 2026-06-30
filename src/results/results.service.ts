import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Result, ResultDocument } from './schemas/result.schema';

@Injectable()
export class ResultsService {
  constructor(@InjectModel(Result.name) private resultModel: Model<ResultDocument>) {}

  async getHistory(userId: string) {
    return this.resultModel.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
  }

  async getResultById(resultId: string, userId: string) {
    return this.resultModel.findOne({ _id: resultId, userId }).lean();
  }

  async getProgressData(userId: string) {
    const results = await this.resultModel
      .find({ userId })
      .sort({ createdAt: 1 })
      .select('totalScore maxScore grade mode topic createdAt')
      .lean();

    const labels = results.map((r) => r.createdAt.toISOString().split('T')[0]);
    const scores = results.map((r) => (r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0));

    return { labels, scores, results };
  }
}
