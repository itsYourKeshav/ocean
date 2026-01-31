import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Category } from '../../category/schemas/category.schema';
import { SubCategory } from '../../sub-category/schemas/sub-category.schema';

export type CourseDocument = Course & Document;

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Category' }], required: true })
  categoryIds: Category[];

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'SubCategory' }] })
  subCategoryIds: SubCategory[];

  @Prop({ default: false })
  isDeleted: boolean;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
