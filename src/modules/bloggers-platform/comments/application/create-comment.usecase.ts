import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { NotFoundException } from "@nestjs/common";
import { PostsRepository } from "../../posts/infrastructure/posts.repository.js";
import { CommentsRepositroy } from "../infrastructure/comments.repository.js";

export class CreateCommentCommand {
    constructor (
        public userId: number,
        public postId: number,
        public content: string
    ) {}
}

@CommandHandler(CreateCommentCommand)
export class CreateCommentUseCase implements ICommandHandler<CreateCommentCommand, number> {
    constructor (
        private postsRepository: PostsRepository,
        private commentsRepository: CommentsRepositroy
    ) {}

    async execute(
        command: CreateCommentCommand
    ): Promise<number> {
        const { userId, postId, content } = command

        const isPostExist = await this.postsRepository.postExistence(postId)

        if (!isPostExist) {
            throw new NotFoundException('Post not found')
        }

        const createdCommentId = await this.commentsRepository.createComment(postId, userId, content)

        return createdCommentId
    }
}