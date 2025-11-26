import { Controller, Get, Post, Body, Param, Patch, Delete, Req, UseGuards, Put } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/jwtAuthGuard';

@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() data: CreateBookingDto, @Req() req: any) {
    return this.bookingsService.create(data, req.user.sub);
  }

 @Get('my')
  getAppointment(@Req() req: any) {
    return this.bookingsService.getAppointment(req.user.sub);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateBookingDto, @Req() req: any) {
    return this.bookingsService.update(id, data, req.user.sub);
  }

  @Get(':id')
  getBookingById(@Param('id') id: string, @Req() req: any) {
    return this.bookingsService.getBookingById(id, req.user.sub);
  } 

  @Delete(':id')
  deleteBooking(@Param('id') id: string, @Req() req: any) {
    return this.bookingsService.deleteBooking(id, req.user.sub);
  } 
} 
