import { LikeStatus } from "../../../../../core/types/like-statuses.js"
import { PostDbRowWithJsonNewestLikes } from "../../domain/post-sql-model.js"
import { ExtendedLikesInfoViewModel } from "./extendedLikes.view-dto.js"

export class PostViewModel {
    id: string
    title: string
    shortDescription: string
    content: string
    blogId: string
    blogName: string
    createdAt: Date
    extendedLikesInfo: ExtendedLikesInfoViewModel

    static mapToView (
        postSqlRowBN: PostDbRowWithJsonNewestLikes
    ) {
        const postViewM = new PostViewModel()

        postViewM.id = postSqlRowBN.id.toString()
        postViewM.title = postSqlRowBN.title
        postViewM.shortDescription = postSqlRowBN.short_description
        postViewM.content = postSqlRowBN.content
        postViewM.blogId = postSqlRowBN.blog_id.toString()
        postViewM.blogName = postSqlRowBN.blog_name
        postViewM.createdAt = postSqlRowBN.created_at
        postViewM.extendedLikesInfo = {
            dislikesCount: postSqlRowBN.dislikes_count,
            likesCount: postSqlRowBN.likes_count,
            myStatus: postSqlRowBN.my_status ?? LikeStatus.None,
            newestLikes: postSqlRowBN.newest_likes.map(likeInf => ({...likeInf, addedAt: new Date(likeInf.addedAt)})) // Serialize timestamp from db to correct data format (because of json aggregation function can't serialize it in db) 
        }

        return postViewM
    }
}