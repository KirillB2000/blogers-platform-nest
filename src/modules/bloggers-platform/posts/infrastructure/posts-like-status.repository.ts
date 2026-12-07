import { InjectModel } from "@nestjs/mongoose";
import { LikeStatusPosts, LikeStatusPostsDocument, type LikeStatusPostsModelType } from "../domain/posts-like-status.entity.js";
import { LikeStatus } from "../../../../core/types/like-statuses.js";
import { PostLikeStatusDbRow, PostLikeStatusSqlModel } from "../domain/post-like-status-model.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";


export class LikeStatusPostsRepository {
    constructor (
        @InjectModel(LikeStatusPosts.name)
        private LikeStatusPostsModel: LikeStatusPostsModelType,

        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async save(likeStatusPostDoc: LikeStatusPostsDocument) {
        await likeStatusPostDoc.save()
    }

    async findLikeStatusForSpecificPost(
        userId: number, 
        postId: number
    ): Promise<PostLikeStatusSqlModel | null> {
        const PostLikeStatusDbRowArray: PostLikeStatusDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM posts_like_status
                WHERE user_id=$1 AND post_id=$2
            `,
            [userId, postId]
        )

        const postLsRow = PostLikeStatusDbRowArray[0] ? PostLikeStatusDbRowArray[0] : null

        return postLsRow ? PostLikeStatusSqlModel.mapToModel(postLsRow) : null
    }

    async deleteLikeStatusForSpecificPost (
        userId: string,
        postId: string
    ): Promise <void> {
        await this.LikeStatusPostsModel.deleteOne(
            {userId, postId}
        ).exec()
    }

    async findNewestLikes(
        postId: string
    ): Promise<LikeStatusPostsDocument[]> {
        return this.LikeStatusPostsModel
            .find({ postId, myStatus: LikeStatus.Like })
            .sort({ addedAt: -1 })
            .limit(3)
            .exec()
    }

    async createLikeStatusInfo(
        userId: number, 
        postId: number, 
        newStatus: LikeStatus
    ): Promise<void> {
        await this.dataSource.query(
            `
                INSERT INTO posts_like_status (user_id, post_id, my_status)
                    VALUES ($1, $2, $3)
            `,
            [userId, postId, newStatus]
        )
    }

    async updateLikeStatusInfo(
        userId: number, 
        postId: number, 
        newStatus: LikeStatus
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE posts_like_status
                SET my_status=$3,
                    updated_at=NOW()
                WHERE user_id=$1 AND post_id=$2
            `,
            [userId, postId, newStatus]
        )
    }
}