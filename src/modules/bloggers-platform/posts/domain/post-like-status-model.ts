import { LikeStatus } from '../../../../core/types/like-statuses.js';

// Db row
export class PostLikeStatusDbRow {
    user_id: number;
    post_id: number;
    my_status: LikeStatus;
    created_at: Date;
    updated_at: Date;
}

export class NewestPostLikesInfoDbRow {
    updated_at: Date;
    user_id: number;
    login: string
}

// Model
export class PostLikeStatusSqlModel {
    userId: number;
    postId: number;
    myStatus: LikeStatus;
    createdAt: Date;
    updatedAt: Date;

    static mapToModel(
        dbRow: PostLikeStatusDbRow
    ): PostLikeStatusSqlModel {
        return {
            userId: dbRow.user_id,
            postId: dbRow.post_id,
            myStatus: dbRow.my_status,
            createdAt: dbRow.created_at,
            updatedAt: dbRow.updated_at,
        };
    }
}