
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { CategoryService } from '../src/category/category.service';
import { SubCategoryService } from '../src/sub-category/sub-category.service';
import { CourseService } from '../src/course/course.service';
import { MongooseModule } from '@nestjs/mongoose';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const categoryService = app.get(CategoryService);
  const subCategoryService = app.get(SubCategoryService);
  const courseService = app.get(CourseService);

  console.log('--- STARTING VERIFICATION ---');

  try {
      // 1. Create Category
      console.log('\n[1] Creating Category...');
      const cat1 = await categoryService.create({ name: 'Programming_' + Date.now(), description: 'All things code' });
      console.log('Category Created:', (cat1 as any)._id);

      // 2. Create SubCategories
      console.log('\n[2] Creating SubCategory...');
      const subCat1 = await subCategoryService.create({ name: 'Web Dev', categoryId: (cat1 as any)._id.toString() });
      console.log('SubCategory Created:', (subCat1 as any)._id);

      // 3. Create Course (Valid)
      console.log('\n[3] Creating Valid Course...');
      const course1 = await courseService.create({
          name: 'NestJS Masterclass',
          price: 99,
          categoryIds: [(cat1 as any)._id.toString()],
          subCategoryIds: [(subCat1 as any)._id.toString()]
      });
      console.log('Course Created:', (course1 as any)._id);

      // 4. Create Course (Invalid - SubCategory mismatch)
      console.log('\n[4] Testing Invalid Course Creation (Expect Error)...');
      try {
          // Create another category
          const cat2 = await categoryService.create({ name: 'Design_' + Date.now(), description: 'Art stuff' });
          
          // Try to link subCat1 (which belongs to cat1) to cat2
          await courseService.create({
              name: 'Bad Course',
              price: 50,
              categoryIds: [(cat2 as any)._id.toString()], // Only selecting Design
              subCategoryIds: [(subCat1 as any)._id.toString()] // But including Web Dev (belongs to Programming)
          });
          console.error('ERROR: Should have failed!');
      } catch (e) {
          console.log('Success: Failed as expected:', e.message);
      }

      // 5. Test Aggregation
      console.log('\n[5] Testing Aggregation...');
      const stats = await categoryService.getCategoriesWithSubCount();
      console.log('Aggregation Result (First 2):', JSON.stringify(stats.slice(0, 2), null, 2));

  } catch (err) {
      console.error('Unexpected Error:', err);
  } finally {
      await app.close();
      console.log('\n--- VERIFICATION DONE ---');
  }
}
bootstrap();
