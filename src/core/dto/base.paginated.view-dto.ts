export abstract class PaginatedViewDto<T> {
    abstract items: T
    totalCount: number
    pagesCount: number
    page: number
    pageSize: number

    public static mapToView<T>(data: {
        items: T
        page: number
        size: number
        totalCount: number | string // TODO: fix after migration
    }): PaginatedViewDto<T> {
        const totalCount = Number(data.totalCount) // TODO: fix after migration

        return {
            totalCount, // TODO: fix after migration
            pagesCount: Math.ceil(Number(data.totalCount) / data.size),
            page: data.page,
            pageSize: data.size,
            items: data.items,
        }
    }
}