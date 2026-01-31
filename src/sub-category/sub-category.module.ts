import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SubCategoryController } from './sub-category.controller';
import { SubCategoryService } from './sub-category.service';
import { SubCategory, SubCategorySchema } from './schemas/sub-category.schema';
import { CategoryModule } from '../category/category.module'; // To validate category existence if needed via service, or just use mongoose check

@Module({
  imports: [
    MongooseModule.forFeature([{ name: SubCategory.name, schema: SubCategorySchema }]),
    CategoryModule
  ],
  controllers: [SubCategoryController],
  providers: [SubCategoryService],
  exports: [MongooseModule], 
})
export class SubCategoryModule {}
