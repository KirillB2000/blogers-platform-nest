import { Injectable, NotFoundException } from "@nestjs/common";
import { GetPostsQueryParams } from "../api/inputDto/get-posts-query-params.input-dto.js";
import { PostViewModel } from "../api/viewDto/post.view-dto.js";
import { PostsPagindatedViewDto } from "../api/viewDto/posts.paginated.view-dto.js";
import { PaginatedViewDto } from "../../../../core/dto/base.paginated.view-dto.js";
import { PostDbRowWithBlogNameAndMyStatus } from "../domain/post-sql-model.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { postSortColumnsMap } from "../api/inputDto/posts-sort-by.js";
import { SortDirection } from "../../../../core/dto/base.query-params.input-dto.js";
import { NewestPostLikesInfoDbRow } from "../domain/post-like-status-model.js";
import { LikeDetailsViewModel } from "../api/viewDto/likeDetails.view-dto.js";


@Injectable()
export class PostsQwRepo {
    
    constructor (
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async getAll ( // TODO: Change SQL query onde day to fix N + 1 problem 😒
        query: GetPostsQueryParams,
        idsFilters: {
            userId?: number | null,
            blogId?: number
        }
    ): Promise<PaginatedViewDto<PostViewModel[]>> {
        const {
            pageNumber,
            pageSize,
            sortBy,
            sortDirection
        } = query

        const { blogId, userId } = idsFilters 

        const skip = query.calculateSkip()

        const conditions: string[] = []
        const params: any[] = []

        if (blogId) {
            params.push(blogId)
            conditions.push(`p.blog_id=$${params.length}`)
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''


        const safeSortBy = postSortColumnsMap[sortBy] ? postSortColumnsMap[sortBy]: 'p.created_at'

        const safeSortDirection = sortDirection === SortDirection.Asc ? 'asc' : 'desc'

        const postsDbRowsBN: PostDbRowWithBlogNameAndMyStatus[] = await this.dataSource.query (
            `
                SELECT p.id, p.title, p.short_description, p.content, p.blog_id, p.created_at, p.likes_count, p.dislikes_count, b.name AS blog_name, pls.my_status
                FROM posts p
                INNER JOIN blogs b
                ON p.blog_id=b.id
                LEFT JOIN posts_like_status pls
                ON pls.user_id=$${params.length + 3} AND pls.post_id=p.id
                ${whereClause}
                ORDER BY ${safeSortBy} ${safeSortDirection}
                LIMIT $${params.length + 1}
                OFFSET $${params.length + 2}
            `,
            [...params, pageSize, skip, userId ?? null]
        )

        const countDbRows: {count: string}[] = await this.dataSource.query(
            `
                SELECT COUNT(*)
                FROM posts p
                ${whereClause}
            `,
            [...params]
        )

        const totalCount = countDbRows[0].count

        const items = await Promise.all(
            postsDbRowsBN.map(async postDbRow => {
                const newestLikesDbArray: NewestPostLikesInfoDbRow[] = await this.dataSource.query(
                    `
                        SELECT pls.updated_at, pls.user_id, u.login
                        FROM posts_like_status pls
                        INNER JOIN users u
                        ON pls.user_id=u.id
                        WHERE post_id=$1 AND pls.my_status='Like'
                        ORDER BY pls.updated_at DESC
                        LIMIT 3
                    `,
                    [postDbRow.id]
                )   
                const newestLikes = newestLikesDbArray.map(postLs => LikeDetailsViewModel.mapToView(postLs))    
                return PostViewModel.mapToView(postDbRow, newestLikes)
            })
        )

        return PostsPagindatedViewDto.mapToView({
            items: items,
            totalCount,
            page: pageNumber,
            size: pageSize
        })
    }

    async getByIdOrFail (
        postId: number,
        userId?: number | null
    ): Promise<PostViewModel> {

        const postsDbRows: PostDbRowWithBlogNameAndMyStatus[] = await this.dataSource.query(
            `
                SELECT p.id, p.title, p.short_description, p.content, p.blog_id, p.created_at, p.likes_count, p.dislikes_count, b.name AS blog_name, pls.my_status
                FROM posts p
                INNER JOIN blogs b
                ON p.blog_id=b.id
                LEFT JOIN posts_like_status pls
                ON pls.user_id=$2 AND pls.post_id=p.id
                WHERE p.id=$1
            `,
            [postId, userId ?? null]
        )

        const postDbRowBN = postsDbRows[0] ? postsDbRows[0] : null

        if (!postDbRowBN) {
            throw new NotFoundException('Post not found')
        }

        const newestLikesDbArray: NewestPostLikesInfoDbRow[] = await this.dataSource.query(
            `
                SELECT pls.updated_at, pls.user_id, u.login
                FROM posts_like_status pls
                INNER JOIN users u
                ON pls.user_id=u.id
                WHERE post_id=$1 AND pls.my_status='Like'
                ORDER BY pls.updated_at DESC
                LIMIT 3
            `,
            [postId]
        )

        const newestLikes = newestLikesDbArray.map(postLs => LikeDetailsViewModel.mapToView(postLs))

        return PostViewModel.mapToView(postDbRowBN, newestLikes)
    }

    async checkPostExistOrFail (
        postId: number
    ): Promise<void> {
        const existArr: {exists: boolean}[] = await this.dataSource.query(
            `
                SELECT EXISTS(SELECT 1 FROM POSTS WHERE id=$1)
            `,
            [postId]
        )

        if (!existArr[0].exists) {
            throw new NotFoundException('Post not found')
        }
    }
} 