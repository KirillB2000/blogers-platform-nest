import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { BlogsQwRepo } from '../infrastructure/blogs.query-repository.js';
import { BlogViewModel } from './viewDto/blogs.view-dto.js';
import { GetBlogsQueryParams } from './inputDto/get-blogs-query-params.input-dto.js';
import { BlogsPaginatedViewDto } from './viewDto/blogs.paginated.view-dto.js';
import { GetPostsQueryParams } from '../../posts/api/inputDto/get-posts-query-params.input-dto.js';
import { PostsPagindatedViewDto } from '../../posts/api/viewDto/posts.paginated.view-dto.js';
import { PostsQwRepo } from '../../posts/infrastructure/posts.query-repository.js';

@Controller('blogs')
export class BlogsController {

    constructor (
        private blogsQwRepo: BlogsQwRepo,
        private postsQwRepo: PostsQwRepo
    ) {}

    @Get()
    async getBlogList(
        @Query() query: GetBlogsQueryParams
    ): Promise<BlogsPaginatedViewDto> {
        return await this.blogsQwRepo.getAll(query)
    }

    @Get(':blogId/posts')
    async getPostListForSpecBlog(
        @Query() query: GetPostsQueryParams,
        @Param('blogId', ParseIntPipe) blogId: number
    ): Promise<PostsPagindatedViewDto> {
        return await this.postsQwRepo.getAll(query, { blogId })
    }

    @Get(':id')
    async getBlogById (
        @Param('id', ParseIntPipe) id: number
    ): Promise<BlogViewModel> {
        return this.blogsQwRepo.getBlogByIdOrFail(id)
    }
}
