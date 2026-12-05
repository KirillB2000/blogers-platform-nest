import { CommandHandler, ICommandHandler } from "@nestjs/cqrs"
import { UsersRepository } from "../../../user-accounts/infrastructure/users.repository.js"
import { CommentsRepositroy } from "../infrastructure/comments.repository.js"
import { ForbiddenException, NotFoundException, UnauthorizedException } from "@nestjs/common"

export class DeleteCommentCommand {

    constructor (
        public userId: number,
        public commentId: number
    ) {}
}

@CommandHandler(DeleteCommentCommand)
export class DeleteCommentUseCase implements ICommandHandler<DeleteCommentCommand, void> {
    constructor (
        private usersRepository: UsersRepository,
        private commentsRepository: CommentsRepositroy
    ) {}

    async execute(
        command: DeleteCommentCommand
    ): Promise<void> {
        const userId = command.userId
        const commentId = command.commentId

        const isUserExist = await this.usersRepository.checkUserExist(userId)

        if (!isUserExist) {
            throw new UnauthorizedException('Unauthorized')
        }

        const commentUserId = await this.commentsRepository.findCommentsUserIdById(commentId)

        if (!commentUserId) {
            throw new NotFoundException('Comment not found')
        }

        if (commentUserId !== userId) {
            throw new ForbiddenException('Forbidden')
        }

        await this.commentsRepository.deleteCommentById(commentId)
    }
}