import { User } from "../../domain/user.entity.js"

export class UserViewDto {
    id: string
    login: string
    email: string
    createdAt: Date

    static mapToView(
        user: User
    ): UserViewDto {
        const dto = new UserViewDto()

        dto.id = user.id.toString()
        dto.login = user.login
        dto.email = user.email
        dto.createdAt = user.createdAt

        return dto
    }
}