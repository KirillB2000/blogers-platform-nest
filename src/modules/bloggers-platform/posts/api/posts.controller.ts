import { Body, Controller, Param, Post, Get, Query, Put, HttpStatus, HttpCode, UseGuards, NotFoundException, ParseIntPipe } from '@nestjs/common';
import { PostsQwRepo } from '../infrastructure/posts.query-repository.js';
import { PostViewModel } from './viewDto/post.view-dto.js';
import { GetPostsQueryParams } from './inputDto/get-posts-query-params.input-dto.js';
import { PostsPagindatedViewDto } from './viewDto/posts.paginated.view-dto.js';
import { GetCommentQueryParams } from '../../comments/api/inputDto/get-comments-qury-params.input-dto.js';
import { CommentsPaginatedViewDto } from '../../comments/api/viewDto/comments.paginated.view-dto.js';
import { CommentsQwRepo } from '../../comments/infrastructure/comments.query-repository.js';
import { PostsRepository } from '../infrastructure/posts.repository.js';
import { CommandBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../user-accounts/guards/bearer/jwt-auth.guard.js';
import { CommentInputModel } from '../../comments/api/inputDto/create-comment.input-dto.js';
import { CommentViewModel } from '../../comments/api/viewDto/comments.view-dto.js';
import { UserContextDto } from '../../../user-accounts/guards/dto/user-context.dto.js';
import { ExtractUserFromRequest } from '../../../user-accounts/guards/decorators/param/extract-user-from-request.js';
import { CreateCommentCommand } from '../../comments/application/create-comment.usecase.js';
import { JwtOptionalAuthGuard } from '../../../user-accounts/guards/bearer/jwt-optional-auth.guard.js';
import { LikeInputModel } from '../../../../core/dto/like-status.input-dto.js';
import { UpdatePostLikeStatusCommand } from '../application/usecases/update-post-like-status.usecase.js';
import { ExtractOptionalUser } from '../../../user-accounts/guards/decorators/param/extract-user-from-request-optional.js';

@Controller('posts')
export class PostsController {

    constructor (
        private postsQwRepo: PostsQwRepo,
        private commentsQwRepo: CommentsQwRepo,

        private commandBus: CommandBus
    ) {}

    @UseGuards(JwtOptionalAuthGuard)
    @Get()
    async getPostsList(
        @Query() query: GetPostsQueryParams,
        @ExtractOptionalUser() user?: UserContextDto
    ): Promise<PostsPagindatedViewDto> {
        const userId = user ? user.id : null

        return await this.postsQwRepo.getAll(query, {userId})
    }

    @UseGuards(JwtOptionalAuthGuard)
    @Get(':id')
    async getPostById (
        @Param('id', ParseIntPipe) id: number,
        @ExtractOptionalUser() user?: UserContextDto
    ): Promise<PostViewModel> {
        const userId = user ? user.id : null
        return await this.postsQwRepo.getByIdOrFail(id, userId)
    }

    // Comment

    @UseGuards(JwtOptionalAuthGuard)
    @Get(':postId/comments')
    async getCommentsListForPostById(
        @Param('postId', ParseIntPipe) postId: number,
        @Query() query: GetCommentQueryParams,
        @ExtractOptionalUser() user?: UserContextDto
    ): Promise<CommentsPaginatedViewDto> {

        const userId = user ? user.id : null

        await this.postsQwRepo.checkPostExistOrFail(postId)

        return await this.commentsQwRepo.getAll(postId, query, userId)
    }

    @UseGuards(JwtAuthGuard)
    @Post(':postId/comments')
    async createComment (
        @ExtractUserFromRequest() user: UserContextDto,
        @Param('postId', ParseIntPipe) postId: number,
        @Body() body: CommentInputModel, 
    ): Promise<CommentViewModel> {
        const { content } = body
        const userId = user.id

        const createdCommentId = await this.commandBus.execute<CreateCommentCommand, number>(new CreateCommentCommand(userId, postId, content))

        const commentView = await this.commentsQwRepo.getCommentByIdOrFail(createdCommentId)

        return commentView
    }

    @UseGuards(JwtAuthGuard)
    @Put(':postId/like-status')
    @HttpCode(HttpStatus.NO_CONTENT)
    async updateLikeSpecPost (
        @ExtractUserFromRequest() user: UserContextDto,
        @Param('postId') postId: string,
        @Body() body: LikeInputModel
    ) {
        const userId = user.id
        await this.commandBus.execute<UpdatePostLikeStatusCommand, void>(new UpdatePostLikeStatusCommand('' + userId, postId, body.likeStatus)) // TODO: to fix when migrate to SQL
    }
}
