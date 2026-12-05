import { InjectModel } from "@nestjs/mongoose";
import { LikeStatusComment, LikeStatusCommentDocument, type LikeStatusCommentModelType } from "../domain/comment-like-status.entity.js";
import { CommentLikeStatusDbRow, CommentLikeStatusModel } from "../domain/comment-like-status-model.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { LikeStatus } from "../../../../core/types/like-statuses.js";


export class CommentsLikeStatusRepository {
    constructor (
        @InjectModel(LikeStatusComment.name)
        private LikeStatusModel: LikeStatusCommentModelType,

        @InjectDataSource()
        private dataSource: DataSource
    ) {}


    async save (
        likeStatusDocument: LikeStatusCommentDocument
    ) {
        likeStatusDocument.save()
    }

    async findLikeStatusForSpecificComment (
        userId: number,
        commentId: number
    ): Promise<CommentLikeStatusModel | null> {
        
        const commentLikeStatusDbRowArr: CommentLikeStatusDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM comments_like_status
                WHERE user_id=$1 AND comment_id=$2
            `,
            [userId, commentId]
        )

        const commentLikeStatusDbRow = commentLikeStatusDbRowArr[0] ? commentLikeStatusDbRowArr[0] : null

        return commentLikeStatusDbRow ? CommentLikeStatusModel.mapToModel(commentLikeStatusDbRow) : null
    }

    async deleteLikeStatus(
        userId: string, 
        commentId: string
    ): Promise<void> {
        await this.LikeStatusModel.deleteOne(
            { userId, commentId }
        )
    }

    async createLikeStatusInfo(
        commentId: number, 
        userId: number, 
        newStatus: LikeStatus
    ): Promise<void> {
        await this.dataSource.query(
            `
                INSERT INTO comments_like_status (comment_id, user_id, my_status)
                    VALUES ($1, $2, $3)
            `,
            [commentId, userId, newStatus]
        )
    }

    async updateLikeStatusInfo(
        commentId: number, 
        userId: number, 
        newStatus: LikeStatus
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE comments_like_status
                SET my_status=$3,
                    updated_at=NOW()
                WHERE comment_id=$1 AND user_id=$2
            `,
            [commentId, userId, newStatus]
        )
    }
}