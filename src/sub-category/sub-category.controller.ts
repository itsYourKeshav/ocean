import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SubCategoryService } from './sub-category.service';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('SubCategories')
@Controller('sub-categories')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a sub-category' })
  @ApiResponse({ status: 201, description: 'The sub-category has been successfully created.' })
  @ApiResponse({ status: 400, description: 'Bad Request (e.g. invalid categoryId)' })
  create(@Body() createSubCategoryDto: CreateSubCategoryDto) {
    return this.subCategoryService.create(createSubCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all sub-categories' })
  @ApiResponse({ status: 200, description: 'Return all sub-categories.' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.subCategoryService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a sub-category' })
  @ApiResponse({ status: 200, description: 'Return a single sub-category.' })
  @ApiResponse({ status: 404, description: 'SubCategory not found.' })
  findOne(@Param('id') id: string) {
    return this.subCategoryService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a sub-category' })
  @ApiResponse({ status: 200, description: 'The sub-category has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'SubCategory not found.' })
  update(@Param('id') id: string, @Body() updateSubCategoryDto: UpdateSubCategoryDto) {
    return this.subCategoryService.update(id, updateSubCategoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a sub-category' })
  @ApiResponse({ status: 200, description: 'The sub-category has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'SubCategory not found.' })
  remove(@Param('id') id: string) {
    return this.subCategoryService.remove(id);
  }
}
