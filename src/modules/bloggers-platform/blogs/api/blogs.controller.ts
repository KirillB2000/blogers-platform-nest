import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { BlogsQwRepo } from '../infrastructure/blogs.query-repository.js';
import { BlogViewModel } from './viewDto/blogs.view-dto.js';
import { GetBlogsQueryParams } from './inputDto/get-blogs-query-params.input-dto.js';
import { BlogsPaginatedViewDto } from './viewDto/blogs.paginated.view-dto.js';
import { GetPostsQueryParams } from '../../posts/api/inputDto/get-posts-query-params.input-dto.js';
import { PostsPagindatedViewDto } from '../../posts/api/viewDto/posts.paginated.view-dto.js';
import { PostsQwRepo } from '../../posts/infrastructure/posts.query-repository.js';
import { JwtOptionalAuthGuard } from '../../../user-accounts/guards/bearer/jwt-optional-auth.guard.js';
import { ExtractUserFromRequest } from '../../../user-accounts/guards/decorators/param/extract-user-from-request.js';
import { UserContextDto } from '../../../user-accounts/guards/dto/user-context.dto.js';
import { ExtractOptionalUser } from '../../../user-accounts/guards/decorators/param/extract-user-from-request-optional.js';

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

    @UseGuards(JwtOptionalAuthGuard)
    @Get(':blogId/posts')
    async getPostListForSpecBlog(
        @Query() query: GetPostsQueryParams,
        @Param('blogId', ParseIntPipe) blogId: number,
        @ExtractOptionalUser() user?: UserContextDto
    ): Promise<PostsPagindatedViewDto> {
        const userId = user ? user.id : null
        return await this.postsQwRepo.getAll(query, { blogId, userId })
    }

    @Get(':id')
    async getBlogById (
        @Param('id', ParseIntPipe) id: number
    ): Promise<BlogViewModel> {
        return this.blogsQwRepo.getBlogByIdOrFail(id)
    }
}
