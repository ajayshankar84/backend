import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiUsageLogService } from './ai-usage-log.service';
import { AiUsageLog, AiUsageLogSchema } from './schemas/ai-usage-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AiUsageLog.name, schema: AiUsageLogSchema }]),
  ],
  controllers: [AiController],
  providers: [AiService, AiUsageLogService],
  exports: [AiService, AiUsageLogService],
})
export class AiModule {}
