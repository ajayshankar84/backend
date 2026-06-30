import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExamPaper, ExamPaperDocument } from './schemas/exam-paper.schema';
import { QuestionBank, QuestionBankDocument } from '../question-bank/schemas/question-bank.schema';
import { QuestionEngineService } from '../question-bank/question-engine.service';
import { AiService } from '../ai/ai.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class PracticeService {
  constructor(
    @InjectModel(ExamPaper.name) private examPaperModel: Model<ExamPaperDocument>,
    @InjectModel(QuestionBank.name) private questionModel: Model<QuestionBankDocument>,
    private questionEngine: QuestionEngineService,
    private aiService: AiService,
    private usersService: UsersService,
  ) {}

  async getQuestion(userId: string, topic: string, type: string, difficulty?: string) {
    return this.questionEngine.getQuestion(userId, topic, type, difficulty);
  }

  async submitAnswer(userId: string, questionId: string, answer: string, mode: string) {
    const question = await this.questionModel.findById(questionId).lean();
    if (!question) throw new NotFoundException('Question not found');

    const evaluation = await this.aiService.evaluateAnswer(question.questionText, answer, mode);

    return {
      feedback: evaluation.feedback,
      score: evaluation.score,
      nextQuestion: evaluation.nextQuestion,
    };
  }

  async generatePaper(userId: string, topic: string, type: string, count: number) {
    const result = await this.questionEngine.generatePaper(userId, topic, type, count);

    const paper = await this.examPaperModel.create({
      userId,
      topic,
      type,
      questions: result.questions.filter((q: any) => q._id).map((q: any) => ({
        questionId: q._id,
        userAnswer: '',
        isCorrect: false,
        score: 0,
        feedback: '',
      })),
      totalScore: 0,
      maxScore: result.questions.length * 10,
      grade: '',
      isCompleted: false,
    });

    return { paperId: paper._id, questions: result.questions, source: result.source };
  }

  async gradePaper(userId: string, paperId: string, answers: { questionId: string; answer: string }[]) {
    const paper = await this.examPaperModel.findOne({ _id: paperId, userId });
    if (!paper) throw new NotFoundException('Paper not found');

    let totalScore = 0;

    for (const ans of answers) {
      const question = await this.questionModel.findById(ans.questionId).lean();
      if (!question) continue;

      if (paper.type === 'objective') {
        const isCorrect = question.correctAnswer.toLowerCase() === ans.answer.toLowerCase();
        const score = isCorrect ? 10 : 0;
        totalScore += score;

        const idx = paper.questions.findIndex((q) => q.questionId?.toString() === ans.questionId);
        if (idx >= 0) {
          paper.questions[idx].userAnswer = ans.answer;
          paper.questions[idx].isCorrect = isCorrect;
          paper.questions[idx].score = score;
        }
      } else {
        const grading = await this.aiService.gradeSubjectiveAnswer(
          question.questionText,
          question.modelAnswer,
          ans.answer,
        );
        totalScore += grading.score || 0;

        const idx = paper.questions.findIndex((q) => q.questionId?.toString() === ans.questionId);
        if (idx >= 0) {
          paper.questions[idx].userAnswer = ans.answer;
          paper.questions[idx].score = grading.score || 0;
          paper.questions[idx].feedback = grading.feedback || '';
        }
      }
    }

    paper.totalScore = totalScore;
    paper.grade = this.calculateGrade(totalScore, paper.maxScore);
    paper.isCompleted = true;
    await paper.save();

    return {
      totalScore: paper.totalScore,
      maxScore: paper.maxScore,
      grade: paper.grade,
      answers: paper.questions,
    };
  }

  async getHistory(userId: string) {
    return this.examPaperModel.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
  }

  async getPaperById(paperId: string, userId: string) {
    const paper = await this.examPaperModel.findOne({ _id: paperId, userId });
    if (!paper) throw new NotFoundException('Paper not found');
    return paper;
  }

  private calculateGrade(score: number, maxScore: number): string {
    if (maxScore === 0) return 'N/A';
    const pct = (score / maxScore) * 100;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    if (pct >= 50) return 'D';
    return 'F';
  }
}
