import { Controller, Get, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './userr.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';

@ApiTags('admin/users')
@Controller('api/admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin','admin')
@ApiSecurity("cookie-auth")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
}