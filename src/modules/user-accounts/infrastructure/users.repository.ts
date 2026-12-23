import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { UserDbRow, UserSqlModel } from "../domain/user-sql-model.js";
import { User } from "../domain/user.entity.js";

@Injectable()
export class UsersRepository {
    constructor(
        @InjectDataSource() private dataSource: DataSource,

        @InjectRepository(User)
        private userRepo: Repository<User>
    ) {}

    async save (
        user: User
    ): Promise<number> {
        const savedInfo = await this.userRepo.save(user)

        return savedInfo.id
    }

    async deleteById (
        id: number
    ): Promise<boolean> {
        const deleteResult = await this.userRepo.delete(id)

        return (deleteResult.affected ?? 0) > 0
    }
    
    async registrateAndCreateUnconfirmedUser (
        login: string, 
        email: string, 
        passwordHash: string,
        confirmationCode: string,
        expirationDate: Date
    ): Promise<void> {
        await this.dataSource.query(
            `
            INSERT INTO users (
                login,
                email,
                password_hash,
                confirmation_code,
                confirm_expiration_date
            )
            VALUES ($1, $2, $3, $4, $5)
            
            `,
            [login, email, passwordHash, confirmationCode, expirationDate]
        )
    }


    async findOrNotFoundFail(
        id: number
    ): Promise<UserDbRow> {
        const usersDbRows: UserDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM users
                WHERE id=$1
            `,
            [id]
        )

        if (!usersDbRows[0]) {
            throw new NotFoundException('User not found')
        }

        return usersDbRows[0]
    }

    async findByLogin (
        login: string
    ): Promise<UserSqlModel | null> {
        
        const usersRows: UserDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM users
                WHERE login=$1
            `,

            [login]
        )

        const userByLogin = usersRows[0] ? usersRows[0] : null

        return userByLogin ? UserSqlModel.mapToModel(userByLogin) : null
    }

    async findByEmail(
        email: string
    ): Promise<UserSqlModel | null> {
        const usersRows: UserDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM users
                WHERE email=$1
            `,

            [email]
        )

        const userByEmail = usersRows[0] ? usersRows[0] : null

        return userByEmail ? UserSqlModel.mapToModel(userByEmail) : null
    }

    async findUserByConfirmationCode(
        confirmationCode: string
    ): Promise<UserSqlModel | null> {
        const rows: UserDbRow[] = await this.dataSource.query(
            `

                SELECT * 
                FROM users
                WHERE confirmation_code=$1

            `,

            [confirmationCode]
        )

        const row = rows[0]

        if (!row) return null

        return UserSqlModel.mapToModel(row)
    }

    async findByLoginOrEmailField(
        loginOrEmail: string
    ): Promise<UserSqlModel | null> {
        const usersRows: UserDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM users
                WHERE login=$1 OR email=$1
            `,
            [loginOrEmail]
        )

        const userRow = usersRows[0] ? usersRows[0] : null 

        return userRow ? UserSqlModel.mapToModel(userRow) : null
    }

    async findUserByRecoveryCode(
        recoveryCode: string
    ): Promise<UserSqlModel | null> {
        const usersRowsDb: UserDbRow[] = await this.dataSource.query (
            `
                SELECT *
                FROM users
                WHERE recovery_code=$1
            `,
            [recoveryCode]
        )

        const userRowDb = usersRowsDb[0] ? usersRowsDb[0] : null

        return userRowDb ? UserSqlModel.mapToModel(userRowDb) : null
    }

    async checkUserExist(
        userId: number
    ): Promise<boolean> {
        const existArray: {exists: boolean}[] = await this.dataSource.query(
            `
                SELECT EXISTS(SELECT 1 FROM users WHERE id=$1)
            `,
            [userId]
        )

        return existArray[0].exists
    }

    async updateIsConfirmedByUserId (
        id: number
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE users
                SET is_confirmed=true,
                    confirmation_code=NULL,
                    confirm_expiration_date=NULL,
                    updated_at=NOW()
                WHERE id=$1
            `,

            [id]
        )
    }

    async updateConfirmationCode (
        id: number,
        confirmationCode: string,
        expirationDate: Date
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE users
                SET confirmation_code=$2,
                    confirm_expiration_date=$3,
                    updated_at=NOW()
                WHERE id=$1
            `,

            [id, confirmationCode, expirationDate]
        )
    }

    async updateRecoveryCode (
        id: number,
        recoveryCode: string, 
        expirationDate: Date
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE users
                SET recovery_code=$2,
                    recovery_expiration_date=$3,
                    updated_at=NOW()
                WHERE id=$1
            `,
            [id, recoveryCode, expirationDate]
        )
    }

    async updatePassword(
        id: number, 
        passwordHash: string
    ): Promise<void> {
        await this.dataSource.query(
            `
                UPDATE users
                SET password_hash=$2,
                    recovery_code=NULL,
                    recovery_expiration_date=NULL,
                    updated_at=NOW()
                WHERE id=$1
            `,
            [id, passwordHash]
        )
    }
}