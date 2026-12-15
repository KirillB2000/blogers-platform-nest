import { Injectable, NotFoundException } from "@nestjs/common";
import { GetPostsQueryParams } from "../api/inputDto/get-posts-query-params.input-dto.js";
import { PostViewModel } from "../api/viewDto/post.view-dto.js";
import { PostsPagindatedViewDto } from "../api/viewDto/posts.paginated.view-dto.js";
import { PaginatedViewDto } from "../../../../core/dto/base.paginated.view-dto.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { postSortColumnsMap } from "../api/inputDto/posts-sort-by.js";
import { SortDirection } from "../../../../core/dto/base.query-params.input-dto.js";
import { PostDbRowWithJsonNewestLikes } from "../domain/post-sql-model.js";


@Injectable()
export class PostsQwRepo {
    
    constructor (
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async getAll (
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

        const postsDbRowsBN: PostDbRowWithJsonNewestLikes[] = await this.dataSource.query (
            `
                SELECT 
                    p.id, 
                    p.title, 
                    p.short_description, 
                    p.content, p.blog_id, 
                    p.created_at, p.likes_count, 
                    p.dislikes_count, 
                    b.name AS blog_name, 
                    pls.my_status,
                    COALESCE(nl.newest_likes, '[]'::json) AS newest_likes
                FROM posts p
                INNER JOIN blogs b
                    ON p.blog_id=b.id
                LEFT JOIN posts_like_status pls
                    ON pls.user_id=$${params.length + 3} AND pls.post_id=p.id
                LEFT JOIN LATERAL (
                    SELECT json_agg(
                        json_build_object(
                            'addedAt', sub.updated_at,
                            'userId', sub.user_id::text,
                            'login', sub.login
                        )
                    ) AS newest_likes
                    FROM (
                        SELECT pls_inner.updated_at, pls_inner.user_id, u.login
                        FROM posts_like_status pls_inner
                        INNER JOIN users u
                        ON pls_inner.user_id=u.id
                        WHERE pls_inner.post_id = p.id AND pls_inner.my_status='Like'
                        ORDER BY pls_inner.updated_at DESC
                        LIMIT 3 
                    ) AS sub
                ) nl ON true
                ${whereClause}
                ORDER BY ${safeSortBy} ${safeSortDirection}
                LIMIT $${params.length + 1}
                OFFSET $${params.length + 2}
            `,
            [...params, pageSize, skip, userId ?? null]
        )

        const items = postsDbRowsBN.map(postDbRow => PostViewModel.mapToView(postDbRow))

        const countDbRows: { count: string }[] = await this.dataSource.query(
            `
                SELECT COUNT(*)
                FROM posts p
                ${whereClause}
            `,
            [...params]
        )

        const totalCount = countDbRows[0].count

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

        const postsDbRows: PostDbRowWithJsonNewestLikes[] = await this.dataSource.query(
            `
                SELECT 
                    p.id, 
                    p.title, 
                    p.short_description, 
                    p.content, p.blog_id, 
                    p.created_at, 
                    p.likes_count, 
                    p.dislikes_count, 
                    b.name AS blog_name, 
                    pls.my_status,
                    COALESCE(nl.newest_likes, '[]'::json) AS newest_likes
                FROM posts p
                INNER JOIN blogs b
                ON p.blog_id=b.id
                LEFT JOIN posts_like_status pls
                ON pls.user_id=$2 AND pls.post_id=p.id
                LEFT JOIN LATERAL (
                    SELECT json_agg(
                        json_build_object(
                            'addedAt', sub.updated_at,
                            'userId', sub.user_id::text,
                            'login', sub.login
                        )
                    ) AS newest_likes
                    FROM (
                        SELECT pls_inner.updated_at, pls_inner.user_id, u.login
                        FROM posts_like_status pls_inner
                        INNER JOIN users u
                        ON pls_inner.user_id=u.id
                        WHERE pls_inner.post_id = p.id AND pls_inner.my_status='Like'
                        ORDER BY pls_inner.updated_at DESC
                        LIMIT 3
                    ) AS sub
                ) nl ON true
                WHERE p.id=$1
            `,
            [postId, userId ?? null]
        )

        const postDbRowBN = postsDbRows[0] ? postsDbRows[0] : null

        if (!postDbRowBN) {
            throw new NotFoundException('Post not found')
        }

        return PostViewModel.mapToView(postDbRowBN)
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