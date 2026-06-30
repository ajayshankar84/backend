import { Controller, Get, Post, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { InterviewSessionService } from './interview-session.service';

@ApiTags('Interview Sessions')
@Controller('interview-sessions')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class InterviewSessionController {
  constructor(private sessionService: InterviewSessionService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new interview session' })
  async create(@Request() req, @Body() body: { topic: string; mode: string }) {
    return this.sessionService.create(req.user.userId, body.topic, body.mode);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user interview session history' })
  async getHistory(@Request() req) {
    return this.sessionService.getUserSessions(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific interview session' })
  async getSession(@Param('id') id: string) {
    return this.sessionService.findById(id);
  }

  @Post(':id/answer')
  @ApiOperation({ summary: 'Add answer to interview session' })
  async addAnswer(
    @Param('id') id: string,
    @Body() body: { questionText: string; userAnswer: string; score: number; feedback: string },
  ) {
    return this.sessionService.addQuestionAndAnswer(
      id,
      body.questionText,
      body.userAnswer,
      body.score,
      body.feedback,
    );
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete an interview session' })
  async completeSession(
    @Param('id') id: string,
    @Body() body: { grade: string; aiFeedback: string },
  ) {
    return this.sessionService.completeSession(id, body.grade, body.aiFeedback);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an interview session' })
  async deleteSession(@Param('id') id: string) {
    await this.sessionService.deleteSession(id);
    return { message: 'Session deleted' };
  }
}
