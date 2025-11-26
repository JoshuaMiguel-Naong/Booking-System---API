import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { GhlService } from '../ghl/ghl.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private ghl: GhlService, 
  ) {}

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    let ghlContactId: string | null = null;
    try {
      const ghlContact = await this.ghl.createContacts({
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName || '',
        email: createUserDto.email,
        phone: createUserDto.phone,
      });
      ghlContactId = ghlContact?.contact?.id || null;
    } catch (error) {
      console.error('Failed to create GHL contact:', error);
  
    }


    const user = await this.prisma.user.create({
      data: {
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName || '',
        email: createUserDto.email,
        phone: createUserDto.phone,
        locationId: createUserDto.locationId || null,
        ghlContactId, 
        password: hashedPassword,
      },
    });

    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: { id: true, firstName: true, email: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, firstName: true, email: true },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
