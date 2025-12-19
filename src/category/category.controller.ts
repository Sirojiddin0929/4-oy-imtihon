import {Controller,Get,Post,Put,Delete,Param,Body,UseGuards,} from '@nestjs/common';
import { CategoriesService } from './category.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/role.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { ApiTags, ApiBody, ApiSecurity } from '@nestjs/swagger';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('categories')
@Controller('api/categories')
export class CategoriesController {
  constructor(private service: CategoriesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  @ApiSecurity("cookie-auth")
  @ApiBody({type:CreateCategoryDto})
  create(@Body() dto:CreateCategoryDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  @ApiSecurity("cookie-auth")
  @ApiBody({type:UpdateCategoryDto})
  update(
    @Param('id') id: string,
    @Body() dto:UpdateCategoryDto
    
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  @ApiSecurity("cookie-auth")
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}