import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { GhlService } from '../ghl/ghl.service';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ghl: GhlService,
  ) {}

  async create(data: CreateBookingDto, userId: string) {
    if (!userId) throw new BadRequestException('User ID is missing');

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    let ghlContactId = user.ghlContactId;
    if (!ghlContactId) {
      const contact = await this.ghl.createContact({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
      });
      ghlContactId = contact.id;

      await this.prisma.user.update({
        where: { id: user.id },
        data: { ghlContactId },
      });
    }

    const locationId = process.env.GHL_LOCATION_ID ?? 'default-location';
    const calendarId =
      data.calendarId ?? process.env.GHL_CALENDAR_ID ?? 'default-calendar';

    const booking = await this.prisma.booking.create({
      data: {
        title: data.title,
        description: data.description,
        address: data.address ?? 'Zoom',
        calendarId,
        locationId,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        appointmentStatus: data.appointmentStatus ?? 'pending',
        userId,
        ghlContactId,
      },
    });

    try {
      const appointment = await this.ghl.createAppointment({
        title: data.title,
        contactId: ghlContactId!,
        calendarId,
        location: locationId,
        startTime: new Date(data.startTime).toISOString(),
        endTime: new Date(data.endTime).toISOString(),
        notes: data.description,
      });

      await this.prisma.booking.update({
        where: { id: booking.id },
        data: { ghlAppointmentId: appointment?.id ?? null },
      });

      console.log('Booking and appointment synced to GHL successfully');
    } catch (error: any) {
      console.error(
        'Failed to create appointment in GHL:',
        error.response?.data ?? error.message,
      );
    }

    return booking;
  }

  async getAppointment(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return []; 

  const bookings = await this.prisma.booking.findMany({
    where: { userId },
    orderBy: { startTime: 'asc' },
  });

  return bookings;
}

async update(bookingId: string, data: Partial<CreateBookingDto>, userId: string) {
  if (!userId) throw new BadRequestException('User ID is missing');

  const booking = await this.prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) throw new BadRequestException('Booking not found');
  if (booking.userId !== userId)
    throw new BadRequestException('You cannot edit this booking');

  const updatedBooking = await this.prisma.booking.update({
    where: { id: bookingId },
    data: {
      title: data.title ?? booking.title,
      description: data.description ?? booking.description,
      address: data.address ?? booking.address,
      startTime: data.startTime ? new Date(data.startTime) : booking.startTime,
      endTime: data.endTime ? new Date(data.endTime) : booking.endTime,
      appointmentStatus: data.appointmentStatus ?? booking.appointmentStatus,
      calendarId: data.calendarId ?? booking.calendarId,
      locationId: data.locationId ?? booking.locationId,
    },
  });

  if (booking.ghlAppointmentId) {
    try {
      await this.ghl.updateAppointment(booking.ghlAppointmentId, {
        title: updatedBooking.title,
        startTime: updatedBooking.startTime.toISOString(),
        endTime: updatedBooking.endTime.toISOString(),
        notes: updatedBooking.description,
      });
    } catch (error: any) {
      console.error('Failed to update GHL appointment:', error.response?.data ?? error.message);
    }
  }

  return updatedBooking;
}

 async getBookingById(bookingId: string, userId:string){

    const data = await this.prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },
    });

    if(!data){
      throw new NotFoundException('Booking Not Found')
    }

    return data
 }

 async deleteBooking(bookingId: string, userId: string) {
  if (!userId) throw new BadRequestException("User ID is missing");

  const booking = await this.prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) throw new BadRequestException("Booking not found");
  if (booking.userId !== userId)
    throw new BadRequestException("You cannot delete this booking");

  if (booking.ghlAppointmentId) {
    try {
      await this.ghl.deleteAppointment(booking.ghlAppointmentId);
    } catch (error) {
      console.error(
        "Failed to delete GHL appointment:",
        error.response?.data ?? error.message
      );
    }
  }

  return this.prisma.booking.delete({
    where: { id: bookingId },
  });
}



}
