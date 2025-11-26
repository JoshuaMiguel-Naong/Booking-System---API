import { Module } from '@nestjs/common';
import { GhlService } from './ghl.service';
import { GhlController } from './ghl.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  controllers: [GhlController],
  providers: [GhlService],
  exports: [GhlService],
})
export class GhlModule {}
