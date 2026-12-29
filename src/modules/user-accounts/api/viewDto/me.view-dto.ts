import { User } from "../../domain/user.entity.js"

export class MeViewDto {
    email: string
    login: string
    userId: string

    static mapToView (
        userDbRow: User
    ): MeViewDto {
        return {
            email: userDbRow.email,
            login: userDbRow.login,
            userId: userDbRow.id.toString()
        }
    }
}