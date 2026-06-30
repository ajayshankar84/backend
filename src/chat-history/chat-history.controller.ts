import { Controller, Get, Post, Delete, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ChatHistoryService } from './chat-history.service';

@ApiTags('Chat History')
@Controller('chat')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ChatHistoryController {
  constructor(private chatHistoryService: ChatHistoryService) {}

  @Get('history')
  @ApiOperation({ summary: 'Get chat history' })
  async getHistory(@Request() req) {
    return this.chatHistoryService.getMessages(req.user.userId);
  }

  @Post('message')
  @ApiOperation({ summary: 'Add a message to chat history' })
  async addMessage(@Request() req, @Body() body: { sender: string; text: string }) {
    return this.chatHistoryService.addMessage(req.user.userId, body.sender, body.text);
  }

  @Delete('history')
  @ApiOperation({ summary: 'Clear chat history' })
  async clearHistory(@Request() req) {
    await this.chatHistoryService.clearHistory(req.user.userId);
    return { message: 'Chat history cleared' };
  }
}
