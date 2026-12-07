import { forwardRef, Module } from '@nestjs/common';
import { CommentsController } from './api/comments.controller.js';
import { CommentsService } from './application/comments.service.js';
import { CommentsQwRepo } from './infrastructure/comments.query-repository.js';
import { DeleteCommentUseCase } from './application/delete-comment.usecase.js';
import { UpdateCommentUseCase } from './application/update-comment.usecase.js';
import { UserAccountsModule } from '../../user-accounts/user-accounts.module.js';
import { CommentsRepositroy } from './infrastructure/comments.repository.js';
import { UpdateCommentLikeStatusUseCase } from './application/update-comment-like-status.usecase.js';
import { CommentsLikeStatusRepository } from './infrastructure/comments-like-status.repository.js';
import { CreateCommentUseCase } from './application/create-comment.usecase.js';
import { PostsModule } from '../posts/posts.module.js';

export const commentsUsecases = [
  CreateCommentUseCase,
  DeleteCommentUseCase,
  UpdateCommentUseCase,
  UpdateCommentLikeStatusUseCase
]

@Module({
  imports: [
    UserAccountsModule,
    forwardRef(() => PostsModule)
  ],
  controllers: [CommentsController],
  providers: [
    CommentsService, 
    CommentsQwRepo,
    CommentsRepositroy,
    CommentsLikeStatusRepository,

    ...commentsUsecases
  ],
  exports: [CommentsService, CommentsQwRepo]
})
export class CommentsModule {}
