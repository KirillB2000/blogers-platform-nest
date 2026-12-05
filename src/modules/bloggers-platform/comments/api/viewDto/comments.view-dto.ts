import { LikeStatus } from "../../../../../core/types/like-statuses.js"
import { CommentDbRowWithUserNameAndMyStatus } from "../../domain/comment-sql-model.js"
import { CommentatorInfoViewDto } from "./commentator-info.view-dto.js"
import { LikesInfoViewDto } from "./likes-info-comment.view-dto.js"

export class CommentViewModel {
    id: string
    content: string
    commentatorInfo: CommentatorInfoViewDto
    createdAt: Date
    likesInfo: LikesInfoViewDto

    static mapToView(
        commentRowDb: CommentDbRowWithUserNameAndMyStatus
    ): CommentViewModel {
        const dto = new CommentViewModel()

        dto.id = commentRowDb.id.toString()
        dto.content = commentRowDb.content
        dto.commentatorInfo = {
            userId: commentRowDb.user_id.toString(),
            userLogin: commentRowDb.user_login
        }
        dto.createdAt = commentRowDb.created_at
        dto.likesInfo = {
            likesCount: commentRowDb.likes_count,
            dislikesCount: commentRowDb.dislikes_count,
            myStatus: commentRowDb.my_status ?? LikeStatus.None
        }

        return dto
    }
}