// Db rows

import { LikeStatus } from "../../../../core/types/like-statuses.js";
import { LikeDetailsViewModel } from "../api/viewDto/likeDetails.view-dto.js";

export class PostDbRow {
    id: number;
    title: string;
    short_description: string;
    content: string;
    blog_id: number;
    likes_count: number;
    dislikes_count: number;
    created_at: Date;
    updated_at: Date;
}

export class PostDbRowWithBlogName extends PostDbRow {
    blog_name: string
}

export class PostDbRowWithJsonNewestLikes extends PostDbRow {
    blog_name: string
    my_status: LikeStatus | null
    newest_likes: LikeDetailsViewModel[]
}

// Models

export class PostSqlModel {
    id: number;
    title: string;
    shortDescription: string;
    content: string;
    blogId: number;
    likesCount: number;
    dislikesCount: number;
    createdAt: Date;
    updatedAt: Date;

    static mapToModel(
        row: PostDbRow
    ): PostSqlModel {
        return {
            id: row.id,
            title: row.title,
            shortDescription: row.short_description,
            content: row.content,
            blogId: row.blog_id,
            likesCount: row.likes_count,
            dislikesCount: row.dislikes_count,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }
}