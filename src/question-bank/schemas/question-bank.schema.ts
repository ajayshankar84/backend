import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type QuestionBankDocument = QuestionBank & Document;

export enum QuestionType {
  INTERVIEW = 'interview',
  SUBJECTIVE = 'subjective',
  OBJECTIVE = 'objective',
}

export enum QuestionDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export enum QuestionSource {
  ADMIN = 'admin',
  AI_GENERATED = 'ai_generated',
}

@Schema({ timestamps: true })
export class QuestionBank {
  @Prop({ required: true, index: true })
  topic: string;

  @Prop({ default: '' })
  subTopic: string;

  @Prop({ required: true })
  questionText: string;

  @Prop({ type: [String], default: [] })
  options: string[];

  @Prop({ default: '' })
  correctAnswer: string;

  @Prop({ default: '' })
  modelAnswer: string;

  @Prop({ type: String, enum: QuestionDifficulty, default: QuestionDifficulty.MEDIUM })
  difficulty: QuestionDifficulty;

  @Prop({ type: String, enum: QuestionType, required: true })
  type: QuestionType;

  @Prop({ type: String, enum: QuestionSource, default: QuestionSource.AI_GENERATED })
  source: QuestionSource;
}

export const QuestionBankSchema = SchemaFactory.createForClass(QuestionBank);
QuestionBankSchema.index({ topic: 1, type: 1, difficulty: 1 });
QuestionBankSchema.index({ topic: 1 });
