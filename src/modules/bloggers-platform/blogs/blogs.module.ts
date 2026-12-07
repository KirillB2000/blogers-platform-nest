import { Module, forwardRef } from '@nestjs/common';
import { BlogsController } from './api/blogs.controller.js';
import { BlogsRepository } from './infrastructure/blogs.repository.js';
import { BlogsQwRepo } from './infrastructure/blogs.query-repository.js';
import { PostsModule } from '../posts/posts.module.js';
import { CreateBlogUseCase } from './application/usecases/create-blog.usecase.js';
import { UpdateBlogUseCase } from './application/usecases/update-blog.usecase.js';
import { DeleteBlogUseCase } from './application/usecases/delete-blog.usecase.js';
import { SaBlogsController } from './api/sa-blogs.controller.js';

const blogsUseCases = [
  CreateBlogUseCase,
  UpdateBlogUseCase,
  DeleteBlogUseCase
]

@Module({
  imports: [
    forwardRef(() => PostsModule )
  ],
  controllers: [BlogsController, SaBlogsController],
  providers: [ 
    BlogsRepository, 
    BlogsQwRepo,

    ...blogsUseCases
  ],
  exports: [BlogsRepository]
})
export class BlogsModule {}
