import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type InterviewSessionDocument = InterviewSession & Document;

class QuestionAnswer {
  @Prop({ required: true })
  questionText: string;

  @Prop({ default: '' })
  userAnswer: string;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: '' })
  feedback: string;
}

const QuestionAnswerSchema = SchemaFactory.createForClass(QuestionAnswer);

@Schema({ timestamps: true })
export class InterviewSession {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  topic: string;

  @Prop({ required: true })
  mode: string;

  @Prop({ type: [QuestionAnswerSchema], default: [] })
  questions: QuestionAnswer[];

  @Prop({ default: '' })
  aiFeedback: string;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: '' })
  grade: string;
}

export const InterviewSessionSchema = SchemaFactory.createForClass(InterviewSession);
InterviewSessionSchema.index({ userId: 1, createdAt: -1 });
