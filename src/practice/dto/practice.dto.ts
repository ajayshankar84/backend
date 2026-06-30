import { IsNotEmpty, IsString, IsOptional, IsNumber, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class GetQuestionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  topic: string;

  @ApiProperty({ enum: ['interview', 'subjective', 'objective'] })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiPropertyOptional({ enum: ['easy', 'medium', 'hard'] })
  @IsOptional()
  @IsString()
  difficulty?: string;
}

export class SubmitAnswerDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  answer: string;

  @ApiProperty({ enum: ['interview', 'subjective', 'objective'] })
  @IsNotEmpty()
  @IsString()
  mode: string;
}

export class GeneratePaperDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  topic: string;

  @ApiProperty({ enum: ['subjective', 'objective'] })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ default: 10 })
  @IsNumber()
  @Min(1)
  @Max(50)
  count: number;
}

export class PaperAnswerItem {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  answer: string;
}

export class GradePaperDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  paperId: string;

  @ApiProperty({ type: [PaperAnswerItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaperAnswerItem)
  answers: PaperAnswerItem[];
}
