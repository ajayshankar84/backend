import { Controller, Get, Post, Put, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { QuestionBankService } from './question-bank.service';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../users/schemas/user.schema';

@ApiTags('Question Bank')
@Controller('questions')
export class QuestionBankController {
  constructor(private questionBankService: QuestionBankService) {}

  @Get()
  @ApiOperation({ summary: 'Get all questions (public)' })
  async getAll(
    @Query('topic') topic?: string,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.questionBankService.findAll(topic, type, page || 1, limit || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a question by ID' })
  async getById(@Param('id') id: string) {
    return this.questionBankService.findById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a question (Admin)' })
  async create(@Body() body: any) {
    return this.questionBankService.create(body);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a question (Admin)' })
  async update(@Param('id') id: string, @Body() body: any) {
    return this.questionBankService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a question (Admin)' })
  async delete(@Param('id') id: string) {
    await this.questionBankService.delete(id);
    return { message: 'Question deleted' };
  }
}
