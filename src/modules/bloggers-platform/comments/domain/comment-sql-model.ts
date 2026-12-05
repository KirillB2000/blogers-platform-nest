// Db rows

import { LikeStatus } from "../../../../core/types/like-statuses.js";

export class CommentDbRow {
    id: number;
    post_id: number;
    content: string;
    user_id: number;
    likes_count: number;
    dislikes_count: number;
    created_at: Date;
    updated_at: Date;
}

export class CommentDbRowWithUserNameAndMyStatus extends CommentDbRow {
    user_login: string
    my_status: LikeStatus | null
}

// Models

export class CommentSqlModel {
    id: number;
    postId: number;
    content: string;
    userId: number;
    likesCount: number;
    dislikesCount: number;
    createdAt: Date
    updatedAt: Date

    static mapToModel (
        dbRow: CommentDbRow
    ): CommentSqlModel {
        return {
            id: dbRow.id,
            postId: dbRow.post_id,
            content: dbRow.content,
            userId: dbRow.user_id,
            likesCount: dbRow.likes_count,
            dislikesCount: dbRow.dislikes_count,
            createdAt: dbRow.created_at,
            updatedAt: dbRow.updated_at
        }
    }
}