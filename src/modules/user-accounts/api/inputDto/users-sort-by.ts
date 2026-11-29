export enum UsersSortBy {
    CreatedAt = 'createdAt',
    Login = 'login',
    Email = 'email'
}

export const usersSortColumnsMap: Record<UsersSortBy, string> = {
    [UsersSortBy.CreatedAt]: 'created_at',
    [UsersSortBy.Login]: 'login',
    [UsersSortBy.Email]: 'email',
}