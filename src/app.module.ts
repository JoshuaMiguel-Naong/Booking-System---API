import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BookingsModule } from './bookings/bookings.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { GhlModule } from './ghl/ghl.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), 
    BookingsModule,
    PrismaModule,
    UsersModule,
    AuthModule,
    GhlModule, 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
