import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersRepository } from "../../../user-accounts/infrastructure/users.repository.js";
import { ForbiddenException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { CommentsRepositroy } from "../infrastructure/comments.repository.js";

export class UpdateCommentCommand {
    constructor (
        public userId: number,
        public commentId: number,
        public content: string
    ) {}
}

@CommandHandler(UpdateCommentCommand)
export class UpdateCommentUseCase implements ICommandHandler<UpdateCommentCommand, void>{
    constructor (
        private usersRepository: UsersRepository,
        private commentsRepository: CommentsRepositroy
    ) {}

    async execute(
        command: UpdateCommentCommand
    ): Promise<void> {
        const { userId, commentId, content } = command

        const user = await this.usersRepository.checkUserExist(userId)

        if (!user) {
            throw new UnauthorizedException('Unauthorized')
        }

        const commentUserId = await this.commentsRepository.findCommentsUserIdById(commentId)
        if (!commentUserId) {
            throw new NotFoundException('Comment not found')
        }

        if (commentUserId !== userId) {
            throw new ForbiddenException('Forbidden')
        }

        await this.commentsRepository.updateComment(commentId, content)

    }
}