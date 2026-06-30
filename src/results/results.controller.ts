import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ResultsService } from './results.service';

@ApiTags('Results')
@Controller('results')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ResultsController {
  constructor(private resultsService: ResultsService) {}

  @Get('history')
  @ApiOperation({ summary: 'Get user result history' })
  async getHistory(@Request() req) {
    return this.resultsService.getHistory(req.user.userId);
  }

  @Get('progress')
  @ApiOperation({ summary: 'Get user progress data for charts' })
  async getProgress(@Request() req) {
    return this.resultsService.getProgressData(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific result' })
  async getResult(@Param('id') id: string, @Request() req) {
    return this.resultsService.getResultById(id, req.user.userId);
  }
}
