import { HttpStatus, INestApplication } from "@nestjs/common";
import { UserInputModel } from "../../src/modules/user-accounts/api/inputDto/uesrs.input-dto.js";
import request, { Response } from 'supertest'
import { LoginInputModel } from "../../src/modules/user-accounts/api/inputDto/login.input-dto.js";
import { BasicAuthTest } from "../utils/basic-auth-test.js";
import { UserViewDto } from "../../src/modules/user-accounts/api/viewDto/users.view-dto.js";
import { LoginSuccessViewModel } from "../../src/modules/user-accounts/api/viewDto/login-success.view-dto.js";

export class UserAuthTestsHelper {
    constructor (
        private app: INestApplication,
        private basicAuthTest: BasicAuthTest
    ) {}

    // STATIC DTO METHODS
    
    static registerUserInputDtoDefault (
        login: string,
        password: string,
        email: string
    ): UserInputModel {
        return {
            login,
            password,
            email
        }
    }

    static loginUserInputDtoDefault (
        loginOrEmail: string,
        password: string
    ): LoginInputModel {
        return {
            loginOrEmail,
            password
        }
    }

    static createUserInputDtoDefault (
        login: string,
        password: string,
        email: string
    ): UserInputModel {
        return {
            login,
            password,
            email
        }
    }

    // INSTANCE METHODS

    async registerUserDefault (
        login: string,
        password: string,
        email: string
    ): Promise<Response> {
        const dto = UserAuthTestsHelper.registerUserInputDtoDefault(login, password, email)

        const response = await request(this.app.getHttpServer())
            .post('/auth/registration')
            .send(dto)
            .expect(HttpStatus.NO_CONTENT)

        return response
    }

    async loginUserDefault (
        loginOrEmail: string,
        password: string
    ): Promise<{accessToken: string, refreshToken: string}> {
        const dto = UserAuthTestsHelper.loginUserInputDtoDefault(loginOrEmail, password)

        const response = await request(this.app.getHttpServer())
            .post('/auth/login')
            .send(dto)
            .expect(HttpStatus.OK)

        const cookies = response.headers['set-cookie'] as unknown as string[]
        const refreshTokenCookie = cookies.find(cookie => cookie.startsWith('refreshToken='))

        const refreshToken = refreshTokenCookie?.split(';')[0].split('=')[1]

        if(!refreshToken) {
            throw new Error('Refresh token cookie not found in login response')
        }

        const { accessToken } = response.body as LoginSuccessViewModel;

        return { accessToken, refreshToken };
    }

    async logout(
        refreshToken: string
    ): Promise<void> {
        await request(this.app.getHttpServer())
            .post('/auth/logout')
            .set('Cookie', `refreshToken=${refreshToken}`)
            .expect(HttpStatus.NO_CONTENT)
    }

    async createUserDefault (
        login: string,
        password: string,
        email: string
    ): Promise<UserViewDto> {
        const dto = UserAuthTestsHelper.createUserInputDtoDefault(
            login,
            password,
            email
        )

        const response = await request(this.app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', this.basicAuthTest.generateBasicAuthToken())
            .send(dto)
            expect(HttpStatus.CREATED)

        return response.body as UserViewDto
    }

    async getUsersList (): Promise<UserViewDto[]> {
        const basicAuthString = this.basicAuthTest.generateBasicAuthToken()

        const userList = await request(this.app.getHttpServer())
            .get('/sa/users')
            .set('Authorization', basicAuthString)
            .expect(HttpStatus.OK)

        return userList.body.items as UserViewDto[]
    }
}