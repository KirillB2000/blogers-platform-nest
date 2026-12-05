import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Comment, CommentDocument, type CommentModelType } from "../domain/comments.entity.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { CommentDbRow } from "../domain/comment-sql-model.js";

@Injectable()
export class CommentsRepositroy {
    constructor (
        @InjectModel(Comment.name)
        private CommentModel: CommentModelType,
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async deleteCommentById (
        commentId: number
    ): Promise<void> {
        await this.dataSource.query(
            `
                DELETE FROM comments
                WHERE id=$1
            `,
            [commentId]
        )
    }

    async findById(
        commentId: string
    ): Promise<CommentDocument | null> {
        const commentDoc = await this.CommentModel.findById(commentId).exec()

        return commentDoc
    }

    async createComment(
        postId: number, 
        userId: number, 
        content: string
    ): Promise<number> {
        const commentsDbRows: Pick<CommentDbRow, 'id'>[] = await this.dataSource.query(
            `
                INSERT INTO comments (post_id, user_id, content)
                    VALUES($1, $2, $3)
                RETURNING id
            `,
            [postId, userId, content]
        )

        return commentsDbRows[0].id
    }

    async findCommentsUserIdById (
        commentId: number
    ): Promise<number | null> {
        const commentDbRowArr: Pick<CommentDbRow, 'user_id'>[] = await this.dataSource.query(
            `
                SELECT user_id
                FROM comments
                WHERE id=$1
            `,
            [commentId]
        )

        return commentDbRowArr[0]?.user_id ?? null
    }

    async checkCommentExist (
        commentId: number
    ): Promise<boolean> {
        const isExistArr: {exists: boolean}[] = await this.dataSource.query(
            `
                SELECT EXISTS(SELECT 1 FROM comments WHERE id=$1)
            `,
            [commentId]
        ) 

        return isExistArr[0].exists
    }

    async updateComment(
        commentId: number, 
        content: string
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE comments
                SET content=$2, updated_at=NOW()
                WHERE id=$1
            `,
            [commentId, content]
        )
    }

    async updateLikesCount(
        commentId: number, 
        likesDelta: number, 
        dislikesDelta: number
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE comments
                SET likes_count = likes_count + $2,
                    dislikes_count = dislikes_count + $3
                WHERE id=$1
            `,
            [commentId, likesDelta, dislikesDelta]
        )
    }
}
