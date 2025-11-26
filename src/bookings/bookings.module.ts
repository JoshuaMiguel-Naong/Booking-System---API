import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module'; 
import { GhlModule } from '../ghl/ghl.module';

@Module({
  imports: [PrismaModule, AuthModule, GhlModule], 
  providers: [BookingsService],
  controllers: [BookingsController],
})
export class BookingsModule {}

