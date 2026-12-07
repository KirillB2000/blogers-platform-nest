import { UserForViewDbRow } from "../../domain/user-sql-model.js"

export class UserViewDto {
    id: string
    login: string
    email: string
    createdAt: Date

    static mapToView(
        user: UserForViewDbRow
    ): UserViewDto {
        const dto = new UserViewDto()

        dto.id = user.id.toString()
        dto.login = user.login
        dto.email = user.email
        dto.createdAt = user.created_at

        return dto
    }
}