export enum BlogsSortBy {
    CreatedAt = 'createdAt',
    Name = 'name',
    Description = 'description',
    WebsiteUrl = 'websiteUrl',
    IsMembership = 'isMembership',
}

export const blogSortColumnsMap: Record<BlogsSortBy, string> = {
    [BlogsSortBy.CreatedAt]: 'created_at',
    [BlogsSortBy.Name]: 'name',
    [BlogsSortBy.Description]: 'description',
    [BlogsSortBy.WebsiteUrl]: 'website_url',
    [BlogsSortBy.IsMembership]: 'is_membership',
}