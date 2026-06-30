import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AiUsageLogDocument = AiUsageLog & Document;

export enum AiRequestType {
  QUESTION_GENERATION = 'question_generation',
  ANSWER_EVALUATION = 'answer_evaluation',
  FOLLOW_UP_GENERATION = 'follow_up_generation',
  PAPER_GENERATION = 'paper_generation',
  SUBJECTIVE_GRADING = 'subjective_grading',
  CHAT_RESPONSE = 'chat_response',
}

@Schema({ timestamps: true })
export class AiUsageLog {
  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: AiRequestType, required: true })
  requestType: AiRequestType;

  @Prop({ default: '' })
  model: string;

  @Prop({ default: 0 })
  promptTokens: number;

  @Prop({ default: 0 })
  completionTokens: number;

  @Prop({ default: 0 })
  totalTokens: number;

  @Prop({ default: 0 })
  latencyMs: number;

  @Prop({ default: true })
  success: boolean;

  @Prop({ default: '' })
  errorMessage: string;

  @Prop({ default: '' })
  topic: string;
}

export const AiUsageLogSchema = SchemaFactory.createForClass(AiUsageLog);
AiUsageLogSchema.index({ userId: 1, createdAt: -1 });
AiUsageLogSchema.index({ requestType: 1 });
AiUsageLogSchema.index({ createdAt: -1 });
