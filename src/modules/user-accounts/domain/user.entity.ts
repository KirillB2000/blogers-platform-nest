import { Column, Entity } from "typeorm"
import { BaseDbEntity } from "../../../core/entities/base.entity.js"
import { UserInputAppDto } from "../application/dto/user-input.app-dto.js"
import { BadRequestException } from "@nestjs/common"
import { isAfter } from "date-fns"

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
        login: string,
        email: string,
        passwordHash: string,
        confirmationCode?: string,
        expirationDate?: Date
    ): User {
        const user = new User()

        user.login = login
        user.email = email
        user.passwordHash = passwordHash
        user.confirmationCode = confirmationCode ?? null
        user.confirmExpirationDate = expirationDate ?? null

        return user
    }

    confirmEmail() {
        this.isConfirmed = true
    }

    updateIsConfirmed() {
        if (this.isConfirmed) {
            throw new BadRequestException([{ message: 'Email already confirmed', field: 'code' }])
        }

        if (!this.confirmExpirationDate || isAfter(new Date(), this.confirmExpirationDate)) {
            throw new BadRequestException([{ message: 'Code expired', field: 'code' }])
        }

        this.isConfirmed = true
        this.confirmationCode = null
        this.confirmExpirationDate = null
    }

    updateConfirmationResending (
        newConfCode: string,
        newConfExpDate: Date
    ) {
        if (this.isConfirmed) {
            throw new BadRequestException([{ message: 'Email already confirmed', field: 'email' }])
        }

        this.confirmationCode = newConfCode
        this.confirmExpirationDate = newConfExpDate
    }

    addPasswordRecoveryInfo (
        recoveryCode: string,
        recoveryExpDate: Date
    ) {
        this.recoveryCode = recoveryCode
        this.recoveryExpirationDate = recoveryExpDate
    }
    
    validateRecoveryCode () {
        if (!this.recoveryExpirationDate || isAfter(new Date(), this.recoveryExpirationDate)) {
            throw new BadRequestException([{ message: 'Recovery code is expired', field: 'recoveryCode' }])
        }
    }

    updatePassword (
        newHashedPassword: string
    ) {

        this.passwordHash = newHashedPassword
        
        this.recoveryCode = null
        this.recoveryExpirationDate = null
    }
}