import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AiService } from './ai.service';
import { AiUsageLogService } from './ai-usage-log.service';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(
    private aiService: AiService,
    private aiUsageLogService: AiUsageLogService,
  ) {}

  @Post('generate-question')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate a question using AI' })
  async generateQuestion(
    @Request() req,
    @Body() body: { topic: string; type: string; difficulty: string },
  ) {
    const start = Date.now();
    try {
      const result = await this.aiService.generateQuestion(body.topic, body.type, body.difficulty);
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'question_generation',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: true,
        topic: body.topic,
      });
      return result;
    } catch (error) {
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'question_generation',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: false,
        errorMessage: error.message,
        topic: body.topic,
      });
      throw error;
    }
  }

  @Post('evaluate-answer')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Evaluate an answer using AI' })
  async evaluateAnswer(
    @Request() req,
    @Body() body: { question: string; answer: string; type: string },
  ) {
    const start = Date.now();
    try {
      const result = await this.aiService.evaluateAnswer(body.question, body.answer, body.type);
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'answer_evaluation',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: true,
      });
      return result;
    } catch (error) {
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'answer_evaluation',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: false,
        errorMessage: error.message,
      });
      throw error;
    }
  }

  @Post('chat')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get AI chat response' })
  async chat(
    @Request() req,
    @Body() body: { message: string; history: any[]; language: string },
  ) {
    const start = Date.now();
    try {
      const result = await this.aiService.generateChatResponse(body.message, body.history, body.language);
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'chat_response',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: true,
      });
      return { response: result };
    } catch (error) {
      await this.aiUsageLogService.log({
        userId: req.user.userId,
        requestType: 'chat_response',
        model: 'gemini-1.5-flash',
        latencyMs: Date.now() - start,
        success: false,
        errorMessage: error.message,
      });
      throw error;
    }
  }
}
