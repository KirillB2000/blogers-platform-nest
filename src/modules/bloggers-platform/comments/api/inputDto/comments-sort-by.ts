export enum CommentsSortBy {
    CreatedAt = 'createdAt',
    Content = 'content',
    PostId = 'postId',
    UserId = 'userId'
}

export const commentSortColumnsMap: Record<CommentsSortBy, string> = {
    [CommentsSortBy.Content]: 'c.content',
    [CommentsSortBy.CreatedAt]: 'c.created_at',
    [CommentsSortBy.PostId]: 'c.post_id',
    [CommentsSortBy.UserId]: 'c.user_id'
};