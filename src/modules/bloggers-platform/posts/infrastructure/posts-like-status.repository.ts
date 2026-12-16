import { LikeStatus } from "../../../../core/types/like-statuses.js";
import { PostLikeStatusDbRow, PostLikeStatusSqlModel } from "../domain/post-like-status-model.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, QueryRunner } from "typeorm";


export class LikeStatusPostsRepository {
    constructor (
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async findLikeStatusForSpecificPost(
        userId: number, 
        postId: number,
        queryRunner?: QueryRunner
    ): Promise<PostLikeStatusSqlModel | null> {
        const executor = queryRunner ?? this.dataSource
        const PostLikeStatusDbRowArray: PostLikeStatusDbRow[] = await executor.query(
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

    async createLikeStatusInfo(
        userId: number, 
        postId: number, 
        newStatus: LikeStatus,
        queryRunner?: QueryRunner
    ): Promise<void> {
        const executor = queryRunner ?? this.dataSource
        await executor.query(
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
        newStatus: LikeStatus,
        queryRunner?: QueryRunner
    ): Promise<void> {
        const executor = queryRunner ?? this.dataSource
        await executor.query(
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