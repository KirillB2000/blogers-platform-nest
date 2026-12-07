import { NewestPostLikesInfoDbRow } from "../../domain/post-like-status-model.js"

export class LikeDetailsViewModel {
    addedAt: Date
    userId: string | null
    login: string | null

    static mapToView (
        likeDetailsDbRow: NewestPostLikesInfoDbRow
    ): LikeDetailsViewModel {
        return {
            addedAt: likeDetailsDbRow.updated_at,
            userId: likeDetailsDbRow.user_id.toString(),
            login: likeDetailsDbRow.login
        }
    }
}