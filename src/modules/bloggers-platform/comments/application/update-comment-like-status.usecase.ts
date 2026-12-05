import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { LikeStatus } from "../../../../core/types/like-statuses.js";
import { CommentsRepositroy } from "../infrastructure/comments.repository.js";
import { NotFoundException, UnauthorizedException } from "@nestjs/common";
import { UsersRepository } from "../../../user-accounts/infrastructure/users.repository.js";
import { CommentsLikeStatusRepository } from "../infrastructure/comments-like-status.repository.js";

export class UpdateCommentLikeStatusCommand {
    constructor (
        public userId: number,
        public commentId: number,
        public likeStatus: LikeStatus
    ) {}
}

@CommandHandler(UpdateCommentLikeStatusCommand)
export class UpdateCommentLikeStatusUseCase implements ICommandHandler<UpdateCommentLikeStatusCommand, void> {
    constructor (
        private commentsRepository: CommentsRepositroy,
        private usersRepository: UsersRepository,
        private commentsLikeStatusRepository: CommentsLikeStatusRepository
    ) {}

    async execute(
        command: UpdateCommentLikeStatusCommand
    ): Promise<void> {
        const { userId, commentId, likeStatus: newStatus, } = command

        let likesDelta = 0;
        let dislikesDelta = 0

        const user = await this.usersRepository.checkUserExist(userId)

        if (!user) {
            throw new UnauthorizedException('Unauthorized')
        }

        const commentExist = await this.commentsRepository.checkCommentExist(commentId)

        if (!commentExist) {
            throw new NotFoundException('Comment not found')
        }

        const likeStatusSqlModel = await this.commentsLikeStatusRepository.findLikeStatusForSpecificComment(userId, commentId)

        const oldStatus = likeStatusSqlModel ? likeStatusSqlModel.myStatus : LikeStatus.None

        if (newStatus === oldStatus) return

        if (!likeStatusSqlModel) {
            await this.commentsLikeStatusRepository.createLikeStatusInfo(commentId, userId, newStatus)
        } else {
            await this.commentsLikeStatusRepository.updateLikeStatusInfo(commentId, userId, newStatus)
        }

        // Update likes count in comment table
        
        if (oldStatus === LikeStatus.Like) likesDelta--;
        if (oldStatus === LikeStatus.Dislike) dislikesDelta--;

        if (newStatus === LikeStatus.Like) likesDelta++;
        if (newStatus === LikeStatus.Dislike) dislikesDelta++;

        await this.commentsRepository.updateLikesCount(commentId, likesDelta, dislikesDelta)
    }
}