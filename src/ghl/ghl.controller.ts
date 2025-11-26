import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { GhlService } from './ghl.service';
import { UpsertContactDto,  } from './dto/upsert.dto';
import { CreateGhlContactDto } from './dto/create.contact';

@Controller('ghl')
export class GhlController {
  constructor(private readonly ghlService: GhlService) {}

  @Get('contact/:id')
  getContact(@Param('id') id: string) {
    return this.ghlService.getContact(id);
  }

 /*  @Post('contact/upsert')
  upsertContact(@Body() data: UpsertContactDto) {
    return this.ghlService.upsertContact(data);
  } */

  @Post('contact/create')
  createContacts(@Body() data: CreateGhlContactDto) {
    return this.ghlService.createContacts(data);
  }
}
