import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubCategory, SubCategoryDocument } from './schemas/sub-category.schema';
import { Category, CategoryDocument } from '../category/schemas/category.schema';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name) private subCategoryModel: Model<SubCategoryDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createSubCategoryDto: CreateSubCategoryDto): Promise<SubCategory> {
    // Validate Category exists
    const categoryExists = await this.categoryModel.findById(createSubCategoryDto.categoryId);
    if (!categoryExists || categoryExists.isDeleted) {
        throw new BadRequestException('Invalid Category ID');
    }

    const createdSubCategory = new this.subCategoryModel(createSubCategoryDto);
    return createdSubCategory.save();
  }

  async findAll(paginationDto: PaginationDto): Promise<{ data: SubCategory[]; total: number; page: number; limit: number }> {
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
      sortOption.createdAt = -1;
    }

    const [data, total] = await Promise.all([
      this.subCategoryModel.find(filter)
        .populate('categoryId', 'name') // Populate category details
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.subCategoryModel.countDocuments(filter).exec(),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<SubCategory> {
    const subCategory = await this.subCategoryModel.findOne({ _id: id, isDeleted: false }).populate('categoryId').exec();
    if (!subCategory) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
    return subCategory;
  }

  async update(id: string, updateSubCategoryDto: UpdateSubCategoryDto): Promise<SubCategory> {
    if (updateSubCategoryDto.categoryId) {
         const categoryExists = await this.categoryModel.findById(updateSubCategoryDto.categoryId);
         if (!categoryExists || categoryExists.isDeleted) {
            throw new BadRequestException('Invalid Category ID');
        }
    }

    const updatedSubCategory = await this.subCategoryModel.findByIdAndUpdate(
      id,
      updateSubCategoryDto,
      { new: true, runValidators: true },
    ).exec();

    if (!updatedSubCategory || updatedSubCategory.isDeleted) {
       throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
    return updatedSubCategory;
  }

  async remove(id: string): Promise<void> {
    const result = await this.subCategoryModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true },
    ).exec();

    if (!result) {
      throw new NotFoundException(`SubCategory with ID ${id} not found`);
    }
  }
}
