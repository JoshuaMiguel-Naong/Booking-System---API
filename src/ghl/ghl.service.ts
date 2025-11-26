import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosRequestConfig } from 'axios';
import { CreateGhlContactDto } from './dto/create.contact';

@Injectable()
export class GhlService {
  private readonly apiKey: string;
  private readonly locationId: string;
  private readonly calendarId: string;
  private readonly baseUrl = 'https://services.leadconnectorhq.com';
  private readonly apiVersion = '2021-07-28';

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('HIGHLEVEL_API_KEY')!;
    this.locationId = this.configService.get<string>('GHL_LOCATION_ID')!;
    this.calendarId = this.configService.get<string>('GHL_CALENDAR_ID')!; 
  }

  get defaultLocationId(): string {
    return this.locationId;
  }

  private async request<T>(config: AxiosRequestConfig): Promise<T> {
    try {
      const response = await axios.request<T>({
        baseURL: this.baseUrl,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Version: this.apiVersion,
          'Content-Type': 'application/json',
          ...(config.headers || {}),
        },
        ...config,
      });
      return response.data;
    } catch (error: any) {
      console.error('GHL API Error:', error.response?.data || error.message);
      throw error.response?.data || error;
    }
  }

  async getContacts() {
    return this.request<any>({
      url: `/contacts?locationId=${this.locationId}`,
      method: 'GET',
    });
  }

  async getContact(contactId: string) {
    return this.request<any>({
      url: `/contacts/${contactId}?locationId=${this.locationId}`,
      method: 'GET',
    });
  }

  async createContact(data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone: string;
    gender?: string;
    address1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    website?: string;
    timezone?: string;
    tags?: string[];
    customFields?: Record<string, any>;
  }) {
    return this.request<any>({
      url: `/contacts?locationId=${this.locationId}`,
      method: 'POST',
      data: {
        ...data,
        name: `${data.firstName} ${data.lastName || ''}`,
        locationId: this.locationId,
      },
    });
  }

  async createContacts(data: CreateGhlContactDto) {
    return this.request<any>({
      method: 'POST',
      url: `/contacts?locationId=${this.locationId}`,
      data: {
        firstName: data.firstName,
        lastName: data.lastName || '',
        name: `${data.firstName} ${data.lastName || ''}`,
        email: data.email,
        phone: data.phone,
        locationId: this.locationId,
      },
    });
  }

  async createAppointment(data: {
  contactId: string;
  title: string;
  calendarId?: string;
  startTime: string;
  endTime: string;
  location?: string;
  serviceName?: string;
  notes?: string;
}) {
  const calendarId = data.calendarId ?? this.calendarId;

  return this.request<any>({
    url: `/calendars/events/appointments`,
    method: 'POST',
    data: {
      ...data,
      calendarId: this.calendarId,
      locationId: this.locationId, 
    },
  });
}


  async getAppointment(contactId: string) {
    return this.request<any>({
      url: `/contacts/${contactId}?locationId=${this.locationId}`,
      method: 'GET',
    });
  }

  async updateAppointment(
  appointmentId: string,
  payload: {
    title?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    notes?: string | null;
  }
) {
  try {
    const body = {
      title: payload.title ?? undefined,
      startTime: payload.startTime ?? undefined,
      endTime: payload.endTime ?? undefined,
      notes: payload.notes ?? undefined,
    };

    const response = await this.request({
      method: 'PUT',
      url: `/calendars/events/appointments/${appointmentId}`, 
      data: body,
    });

    return response;
  } catch (error) {
    console.error('Error updating appointment:', error);
    return null;
  }
}

async deleteAppointment(appointmentId: string) {
  if (!appointmentId) {
    throw new Error("GHL Appointment ID is required");
  }

  try {
    const response = await this.request({
      method: "DELETE",
      url: `/calendars/events/${appointmentId}`, 
    });

    return response;
  } catch (error: any) {
    console.error(
      "Failed to delete GHL appointment:",
      error.response?.data ?? error.message
    );
    return null;
  }
}



}
