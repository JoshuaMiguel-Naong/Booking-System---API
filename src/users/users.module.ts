import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaService } from '../prisma/prisma.service';
import { GhlService } from '../ghl/ghl.service'

@Module({
  controllers: [UsersController],
  providers: [UsersService, PrismaService, GhlService],
  exports: [UsersService],
})
export class UsersModule {}
