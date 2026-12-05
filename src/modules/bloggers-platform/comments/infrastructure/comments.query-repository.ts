import { Injectable, NotFoundException } from "@nestjs/common";
import { CommentViewModel } from "../api/viewDto/comments.view-dto.js";
import { GetCommentQueryParams } from "../api/inputDto/get-comments-qury-params.input-dto.js";
import { CommentsPaginatedViewDto } from "../api/viewDto/comments.paginated.view-dto.js";
import { CommentDbRowWithUserNameAndMyStatus } from "../domain/comment-sql-model.js";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { commentSortColumnsMap } from "../api/inputDto/comments-sort-by.js";
import { SortDirection } from "../../../../core/dto/base.query-params.input-dto.js";

@Injectable()
export class CommentsQwRepo {
    
    constructor(
        @InjectDataSource()
        private dataSource: DataSource
    ) {}

    async getCommentByIdOrFail(
        commentId: number,
        userId?: number | null
    ): Promise<CommentViewModel> {

        const commentsDbRowsWithUserName: CommentDbRowWithUserNameAndMyStatus[] = await this.dataSource.query(
            `
                SELECT 
                    c.id, c.content, c.user_id, c.created_at, c.likes_count, c.dislikes_count, u.login as user_login, cls.my_status
                FROM comments c
                JOIN users u
                ON c.user_id=u.id
                LEFT JOIN comments_like_status cls
                ON cls.comment_id = c.id AND cls.user_id=$2
                WHERE c.id=$1

            `,
            [commentId, userId ?? null]
        )

        const commentDbRow = commentsDbRowsWithUserName[0]

        if (!commentDbRow) {
            throw new NotFoundException('Comment not found')
        }

        const commentViewModel = CommentViewModel.mapToView(commentDbRow)

        return commentViewModel
    }

    async getAll (
        postId: number,
        query: GetCommentQueryParams,
        userId?: number | null
    ): Promise <CommentsPaginatedViewDto> {
        const {
            pageNumber,
            pageSize,
            sortBy,
            sortDirection
        } = query

        // add filter if needed
        const skip = query.calculateSkip()

        const safeSortBy = commentSortColumnsMap[sortBy]
            ? commentSortColumnsMap[sortBy]
            : commentSortColumnsMap.createdAt

        const safeSortDirection = sortDirection === SortDirection.Asc ? SortDirection.Asc : SortDirection.Desc 

        const commentsDbRows: CommentDbRowWithUserNameAndMyStatus[] = await this.dataSource.query(
            `
                SELECT
                    c.id, c.content, c.user_id, c.created_at, c.likes_count, c.dislikes_count, u.login as user_login, cls.my_status
                FROM comments c
                JOIN users u
                ON c.user_id = u.id
                LEFT JOIN comments_like_status cls
                ON cls.user_id = $2 AND cls.comment_id = c.id
                WHERE c.post_id=$1
                ORDER BY ${safeSortBy} ${safeSortDirection}
                LIMIT $3
                OFFSET $4

            `,
            [postId, userId ?? null, pageSize, skip]
        )

        const items: CommentViewModel[] = commentsDbRows.map (commentDbRows => CommentViewModel.mapToView(commentDbRows))

        const arrayWithCount: {count: string}[] = await this.dataSource.query(
            `
                SELECT COUNT(*)
                FROM comments
                WHERE post_id=$1 
            `,
            [postId]
        )

        const totalCount = arrayWithCount[0].count

        return CommentsPaginatedViewDto.mapToView({
            items,
            totalCount,
            page: pageNumber,
            size: pageSize
        })
    }
}
