export enum PostsSortBy {
    CreatedAt = 'createdAt',
    Title = 'title',
    ShortDescription = 'shortDescription',
    Content = 'content',
    BlogId = 'blogId',
    BlogName = 'blogName',
}

export const postSortColumnsMap: Record<PostsSortBy, string> = {
    [PostsSortBy.CreatedAt]: 'p.created_at',
    [PostsSortBy.Title]: 'p.title',
    [PostsSortBy.ShortDescription]: 'p.short_description',
    [PostsSortBy.Content]: 'p.content',
    [PostsSortBy.BlogId]: 'p.blog_id',
    [PostsSortBy.BlogName]: 'b.name',
};