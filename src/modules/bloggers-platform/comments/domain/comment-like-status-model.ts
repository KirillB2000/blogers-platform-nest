import { LikeStatus } from "../../../../core/types/like-statuses.js"

export class CommentLikeStatusDbRow {
    comment_id: number;
    user_id: number;
    my_status: LikeStatus;
    created_at: Date;
    updated_at: Date;
}


// Models

export class CommentLikeStatusModel {
    commentId: number;
    userId: number;
    myStatus: LikeStatus;
    createdAt: Date;
    updatedAt: Date;

    static mapToModel(
        row: CommentLikeStatusDbRow
    ): CommentLikeStatusModel {
        const model = new CommentLikeStatusModel();
        model.commentId = row.comment_id;
        model.userId = row.user_id;
        model.myStatus = row.my_status;
        model.createdAt = row.created_at;
        model.updatedAt = row.updated_at;

        return model;
    }
}

