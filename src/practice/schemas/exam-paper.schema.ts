import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ExamPaperDocument = ExamPaper & Document;

class PaperQuestion {
  @Prop({ type: Types.ObjectId, ref: 'QuestionBank', required: true })
  questionId: Types.ObjectId;

  @Prop({ default: '' })
  userAnswer: string;

  @Prop({ default: false })
  isCorrect: boolean;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: '' })
  feedback: string;
}

const PaperQuestionSchema = SchemaFactory.createForClass(PaperQuestion);

@Schema({ timestamps: true })
export class ExamPaper {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  topic: string;

  @Prop({ required: true })
  type: string;

  @Prop({ default: 'medium' })
  difficulty: string;

  @Prop({ type: [PaperQuestionSchema], default: [] })
  questions: PaperQuestion[];

  @Prop({ default: 0 })
  totalScore: number;

  @Prop({ default: 0 })
  maxScore: number;

  @Prop({ default: '' })
  grade: string;

  @Prop({ default: false })
  isCompleted: boolean;

  @Prop({ default: '' })
  aiFeedback: string;
}

export const ExamPaperSchema = SchemaFactory.createForClass(ExamPaper);
ExamPaperSchema.index({ userId: 1, createdAt: -1 });
ExamPaperSchema.index({ topic: 1, type: 1 });
