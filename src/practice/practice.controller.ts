import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PracticeService } from './practice.service';
import { GetQuestionDto, SubmitAnswerDto, GeneratePaperDto, GradePaperDto } from './dto/practice.dto';

@ApiTags('Practice')
@Controller('practice')
export class PracticeController {
  constructor(private practiceService: PracticeService) {}

  @Post('get-question')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a question (DB-first, LLM fallback)' })
  async getQuestion(@Request() req, @Body() dto: GetQuestionDto) {
    return this.practiceService.getQuestion(req.user.userId, dto.topic, dto.type, dto.difficulty);
  }

  @Post('submit-answer')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit an answer for evaluation' })
  async submitAnswer(@Request() req, @Body() dto: SubmitAnswerDto) {
    return this.practiceService.submitAnswer(req.user.userId, dto.questionId, dto.answer, dto.mode);
  }

  @Post('generate-paper')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate an exam paper' })
  async generatePaper(@Request() req, @Body() dto: GeneratePaperDto) {
    return this.practiceService.generatePaper(req.user.userId, dto.topic, dto.type, dto.count);
  }

  @Post('grade-paper')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Grade a submitted paper' })
  async gradePaper(@Request() req, @Body() dto: GradePaperDto) {
    return this.practiceService.gradePaper(req.user.userId, dto.paperId, dto.answers);
  }

  @Get('history')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user result history' })
  async getHistory(@Request() req) {
    return this.practiceService.getHistory(req.user.userId);
  }
}
