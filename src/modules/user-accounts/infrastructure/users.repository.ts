import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../domain/user.entity.js";

@Injectable()
export class UsersRepository {
    constructor(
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


    async findOrNotFoundFail(
        id: number
    ): Promise<User> {

        const user = await this.userRepo.findOneBy({ id })

        if (!user) {
            throw new NotFoundException('User not found')
        }

        return user
    }

    async findByLogin (
        login: string
    ): Promise<User | null> {
        
        const user = await this.userRepo.findOneBy({ login })

        return user
    }

    async findByEmail(
        email: string
    ): Promise<User | null> {

        const user = await this.userRepo.findOneBy({ email })

        return user
    }

    async findUserByConfirmationCode(
        confirmationCode: string
    ): Promise<User | null> {

        const user = await this.userRepo.findOneBy({ confirmationCode })

        return user
    }

    async findByLoginOrEmailField(
        loginOrEmail: string
    ): Promise<User | null> {
        const user = await this.userRepo.findOne({
            where: [
                {login: loginOrEmail},
                {email: loginOrEmail}
            ]
        })

        return user
    }

    async findUserByRecoveryCode(
        recoveryCode: string
    ): Promise<User | null> {
        const user = await this.userRepo.findOneBy({ recoveryCode })

        return user
    }

    async checkUserExist(
        userId: number
    ): Promise<boolean> {
        const userExist = await this.userRepo.existsBy({
            id: userId
        })

        return userExist
    }
}