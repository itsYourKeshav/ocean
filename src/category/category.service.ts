import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      const createdCategory = new this.categoryModel(createCategoryDto);
      return await createdCategory.save();
    } catch (error) {
       if (error.code === 11000) {
        throw new BadRequestException('Category with this name already exists');
      }
      throw error;
    }
  }

  async findAll(paginationDto: PaginationDto): Promise<{ data: Category[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, search, sort, order = 'asc' } = paginationDto;
    const skip = (page - 1) * limit;

    const filter: any = { isDeleted: false };
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const sortOption: any = {};
    if (sort) {
      sortOption[sort] = order.toLowerCase() === 'desc' ? -1 : 1;
    } else {
      sortOption.createdAt = -1; // Default sort
    }

    const [data, total] = await Promise.all([
      this.categoryModel.find(filter).sort(sortOption).skip(skip).limit(limit).exec(),
      this.categoryModel.countDocuments(filter).exec(),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryModel.findOne({ _id: id, isDeleted: false }).exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const updatedCategory = await this.categoryModel.findByIdAndUpdate(
      id,
      updateCategoryDto,
      { new: true, runValidators: true },
    ).exec();

    if (!updatedCategory || updatedCategory.isDeleted) {
       throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return updatedCategory;
  }

  async remove(id: string): Promise<void> {
    // Soft delete
    const result = await this.categoryModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true },
    ).exec();

    if (!result) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
  }

  async getCategoriesWithSubCount() {
      // Aggregation
      return this.categoryModel.aggregate([
          { $match: { isDeleted: false } },
          {
              $lookup: {
                  from: 'subcategories', // Ensure this matches the collection name of SubCategory
                  localField: '_id',
                  foreignField: 'categoryId',
                  as: 'subCategories'
              }
          },
          {
              $project: {
                  name: 1,
                  description: 1,
                  subCategoryCount: { $size: '$subCategories' }
              }
          }
      ]).exec();
  }
}
