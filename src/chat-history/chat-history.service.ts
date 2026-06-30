import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ChatHistory, ChatHistoryDocument } from './schemas/chat-history.schema';

@Injectable()
export class ChatHistoryService {
  constructor(
    @InjectModel(ChatHistory.name) private chatModel: Model<ChatHistoryDocument>,
  ) {}

  async getOrCreate(userId: string): Promise<ChatHistoryDocument> {
    let chat = await this.chatModel.findOne({ userId });
    if (!chat) {
      chat = await this.chatModel.create({ userId, messages: [] });
    }
    return chat;
  }

  async addMessage(userId: string, sender: string, text: string): Promise<ChatHistoryDocument> {
    let chat = await this.chatModel.findOne({ userId });
    if (!chat) {
      chat = await this.chatModel.create({ userId, messages: [] });
    }
    chat.messages.push({ sender, text, timestamp: new Date() } as any);
    await chat.save();
    return chat;
  }

  async getMessages(userId: string): Promise<any[]> {
    const chat = await this.chatModel.findOne({ userId }).lean();
    return chat?.messages || [];
  }

  async clearHistory(userId: string): Promise<void> {
    await this.chatModel.findOneAndUpdate({ userId }, { messages: [] });
  }

  async deleteChat(userId: string): Promise<void> {
    const result = await this.chatModel.findOneAndDelete({ userId });
    if (!result) throw new NotFoundException('Chat history not found');
  }
}
