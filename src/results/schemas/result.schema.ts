import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ResultDocument = Result & Document;

class PaperAnswer {
  @Prop({ required: true })
  questionId: string;

  @Prop({ default: '' })
  userAnswer: string;

  @Prop({ default: false })
  isCorrect: boolean;

  @Prop({ default: 0 })
  score: number;
}

const PaperAnswerSchema = SchemaFactory.createForClass(PaperAnswer);

@Schema({ timestamps: true })
export class Result {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  mode: string;

  @Prop({ required: true })
  topic: string;

  @Prop({ type: [PaperAnswerSchema], default: [] })
  answers: PaperAnswer[];

  @Prop({ default: 0 })
  totalScore: number;

  @Prop({ default: 0 })
  maxScore: number;

  @Prop({ default: '' })
  grade: string;

  @Prop({ default: '' })
  aiFeedback: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const ResultSchema = SchemaFactory.createForClass(Result);
ResultSchema.index({ userId: 1, createdAt: -1 });
