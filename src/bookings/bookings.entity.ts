export type BookingStatus = "Pending" | "Confirmed" | "Cancelled";

export interface Booking {
  id: string;
  userId: string;
  title: string;
  description: string;
  address: string;
  calendarId?: string | null;
  locationId?: string | null;
  startTime: string;
  endTime: string;
  appointmentStatus: "pending" | "confirmed" | "cancelled";
  ghlContactId?: string | null;
  ghlAppointmentId?: string | null;
}

