import { IsString, IsNotEmpty, IsOptional, IsNumber, IsMongoId, IsArray, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ type: [String], example: ['60d5ecb8b5c9c52b34e5f5a1'] })
  @IsArray()
  @IsMongoId({ each: true })
  @ArrayMinSize(1)
  categoryIds: string[];

  @ApiProperty({ type: [String], required: false })
  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  subCategoryIds?: string[];
}
