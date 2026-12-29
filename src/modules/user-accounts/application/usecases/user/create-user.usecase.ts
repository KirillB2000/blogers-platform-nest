import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UsersRepository } from "../../../infrastructure/users.repository.js";
import { PasswordService } from "../../adapters/password.service.js";
import { CreateUserAppDto } from "../../dto/create-user.app-dto.js";
import { User } from "../../../domain/user.entity.js";

export class CreateUserCommand { // Command with all essential date for execute the command
    constructor(
        public dto: CreateUserAppDto
    ) {}
}

@CommandHandler(CreateUserCommand) // indicate that CreateUserUseCase class is CreateUserCommand handler
export class CreateUserUseCase implements ICommandHandler<CreateUserCommand, number> { // interface ICommandHandler used for strict typing (CreateUserCommand when enter execute() method and string on the exit)
    constructor (
        private usersRepository: UsersRepository,
        private passwordService: PasswordService
    ) {}

    async execute(
        command: CreateUserCommand
    ): Promise<number> {

        const { dto } = command

        const passwordHash = await this.passwordService.hashPassword(dto.password)

        const user = User.createInstance(
            dto.login,
            dto.email,
            passwordHash
        )

        user.confirmEmail()

        const userId = await this.usersRepository.save(user)

        return userId
    }
}