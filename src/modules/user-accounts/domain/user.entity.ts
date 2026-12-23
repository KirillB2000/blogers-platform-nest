import { Column, Entity } from "typeorm"
import { BaseDbEntity } from "../../../core/entities/base.entity.js"
import { UserInputAppDto } from "../application/dto/user-input.app-dto.js"

export const loginConstraints = {
    minLength: 3,
    maxLength: 10
}


export const passwordConstraints = {
    minLength: 6,
    maxLength: 20
}


//  TODO: waiting for typeorm entity

// In usecases:

// @InjectRepository(User)
// private userRepo: Repository<User>

@Entity('users')
export class User extends BaseDbEntity {
    @Column({type: 'varchar', unique: true})
    login: string

    @Column({ type: 'varchar', unique: true })
    email: string

    @Column({ name: 'password_hash', type: 'varchar'})
    passwordHash: string

    @Column({ name: 'is_confirmed', type: 'boolean', default: false })
    isConfirmed: boolean

    @Column({ name: 'confirmation_code', type: 'varchar', nullable: true })
    confirmationCode: string | null

    @Column({ name: 'confirm_expiration_date', type: 'timestamptz', nullable: true })
    confirmExpirationDate: Date | null

    @Column({ name: 'recovery_code', type: 'varchar', nullable: true })
    recoveryCode: string | null

    @Column({ name: 'recovery_expiration_date', type: 'timestamptz', nullable: true })
    recoveryExpirationDate: Date | null

    static createInstance (
        dto: UserInputAppDto
    ): User {
        const user = new User()

        user.login = dto.login
        user.email = dto.email
        user.passwordHash = dto.password

        return user
    }

    confirmEmail () {
        this.isConfirmed = true
        this.confirmationCode = null
        this.confirmExpirationDate = null
    }
}