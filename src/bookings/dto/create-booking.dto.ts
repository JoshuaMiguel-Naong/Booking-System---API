import { IsString, IsEnum, IsOptional, IsISO8601 } from "class-validator";
import { BookingStatusEnum } from "../enums/booking.status.enum";

export class CreateBookingDto {
  @IsString()
  title: string;

  @IsEnum(BookingStatusEnum)
  appointmentStatus: BookingStatusEnum;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  calendarId?: string;

  @IsString()
  locationId: string;

  @IsString()
  contactId: string; 

  @IsISO8601()
  startTime: string;

  @IsISO8601()
  endTime: string;
}
