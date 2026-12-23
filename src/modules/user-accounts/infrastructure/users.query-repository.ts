import { UserViewDto } from "../api/viewDto/users.view-dto.js";
import { NotFoundException } from "@nestjs/common";
import { GetUsersQueryParams } from "../api/inputDto/get-users-query-params.input-dto.js";
import { UsersPaginatedViewDto } from "../api/viewDto/users.paginated.view-dto.js";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { Brackets, DataSource, Repository } from "typeorm";
import { SortDirection } from "../../../core/dto/base.query-params.input-dto.js";
import { User } from "../domain/user.entity.js";
import { UsersSortBy } from "../api/inputDto/users-sort-by.js";


export class UsersQwRepo {
    constructor (
        @InjectDataSource() private dataSource: DataSource,

        @InjectRepository(User)
        private userRepo: Repository<User>

    ) {}

    async getByIdOrNotFoundFail(
        id: number
    ): Promise <UserViewDto> {
        const usersRows = await this.dataSource.query(
            `
            SELECT id, login, email, created_at
            FROM "users"
            WHERE "id"=$1

            `,
            [id]
        )

        const userRow = usersRows[0]

        if (!userRow) {
            throw new NotFoundException('User not found')
        }

        const userViewModel: UserViewDto = {
            id: userRow.id.toString(),
            login: userRow.login,
            email: userRow.email,
            createdAt: userRow.created_at
        }

        return userViewModel
    }

    async getAll(
        query: GetUsersQueryParams
    ): Promise<UsersPaginatedViewDto> {

        let {
            pageNumber,
            pageSize,
            sortBy,
            sortDirection,
            searchLoginTerm,
            searchEmailTerm
        } = query

        const skip = query.calculateSkip()

        const qb = this.userRepo.createQueryBuilder('u')

        if (searchLoginTerm || searchEmailTerm) {
            qb.andWhere(
                new Brackets((subQb) => {
                    if (searchLoginTerm) {
                        subQb.orWhere('u.login ILIKE :login', { login: `%${searchLoginTerm}%` })
                    }

                    if (searchEmailTerm) {
                        subQb.orWhere('u.email ILIKE :email', { email: `%${searchEmailTerm}%` })
                    }
                })
            )
        }

        const safeSortBy = sortBy ?? UsersSortBy.CreatedAt     
        const safeSortDirection = sortDirection === SortDirection.Asc ? 'ASC' : 'DESC';

        qb.select(['u.id', 'u.login', 'u.email', 'u.createdAt'])

        qb.orderBy(`u.${safeSortBy}`, safeSortDirection)

        qb.skip(skip).take(pageSize)

        const [users, totalCount] = await qb.getManyAndCount()
        
        const items: UserViewDto[] = users.map((userRow: User) => UserViewDto.mapToView(userRow))

        return UsersPaginatedViewDto.mapToView({
            items,
            page: pageNumber,
            size: pageSize,
            totalCount
        })
    }
}