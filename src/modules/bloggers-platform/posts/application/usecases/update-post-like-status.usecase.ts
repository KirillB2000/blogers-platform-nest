import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { LikeStatus } from "../../../../../core/types/like-statuses.js";
import { PostsRepository } from "../../infrastructure/posts.repository.js";
import { NotFoundException, UnauthorizedException } from "@nestjs/common";
import { UsersRepository } from "../../../../user-accounts/infrastructure/users.repository.js";
import { LikeStatusPostsRepository } from "../../infrastructure/posts-like-status.repository.js";

export class UpdatePostLikeStatusCommand {
    constructor (
        public userId: number,
        public postId: number,
        public newStatus: LikeStatus
    ) {

    }
}

@CommandHandler(UpdatePostLikeStatusCommand)
export class UpdatePostLikeStatusUseCase implements ICommandHandler<UpdatePostLikeStatusCommand, void> {
    constructor (
        private postsRepository: PostsRepository,
        private usersRepository: UsersRepository,
        private likeStatusPostsRepository: LikeStatusPostsRepository
    ) {

    }

    async execute(
        command: UpdatePostLikeStatusCommand
    ): Promise<void> {
        const { userId, postId, newStatus } = command

        let likesDelta = 0
        let dislikesDelta = 0

        const user = await this.usersRepository.checkUserExist(userId)

        if (!user) {
            throw new UnauthorizedException('Unauthorized')
        }

        const postExist = await this.postsRepository.postExistence(postId)

        if (!postExist) {
            throw new NotFoundException('Post not found')
        }

        let postLikeStatusSqlModel = await this.likeStatusPostsRepository.findLikeStatusForSpecificPost(userId, postId)

        const oldStatus = postLikeStatusSqlModel ? postLikeStatusSqlModel.myStatus : LikeStatus.None

        if (newStatus === oldStatus) return

        if (!postLikeStatusSqlModel) {
            await this.likeStatusPostsRepository.createLikeStatusInfo(userId, postId, newStatus)
        } else {
            await this.likeStatusPostsRepository.updateLikeStatusInfo(userId, postId, newStatus)
        }

        // Update likes count in comment table

        if (oldStatus === LikeStatus.Like) likesDelta--;
        if (oldStatus === LikeStatus.Dislike) dislikesDelta--;

        if (newStatus === LikeStatus.Like) likesDelta++;
        if (newStatus === LikeStatus.Dislike) dislikesDelta++;


        await this.postsRepository.updateLikesCount(postId, likesDelta, dislikesDelta)
    }
}