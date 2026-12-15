import { HttpStatus, INestApplication} from "@nestjs/common"
import { App } from "supertest/types.js"
import { UserAuthTestsHelper } from "./user-auth.test-helper.js"
import { EmailService } from "../../src/modules/notification/email.service.js"
import { MockInstance } from "vitest"
import { SecurityDeviceTestsHelper } from "./security-devices.test-helper.js"
import request from 'supertest'
import { initTestsSettings } from "../utils/init-settings.js"

// Linked tests
describe('AuthController (e2e)', () => {
    let app: INestApplication<App>
    let userAuthTestsHelper: UserAuthTestsHelper
    let securityDevicesTestHelper: SecurityDeviceTestsHelper
    let emailService: EmailService
    let sendEmailMock: MockInstance<EmailService['sendConfirmationEmail']>

    beforeAll(async () => {

        ({app, userAuthTestsHelper, securityDevicesTestHelper, emailService} = await initTestsSettings())


        sendEmailMock = vi.spyOn(emailService, 'sendConfirmationEmail').mockResolvedValue(undefined)
    })

    beforeEach (async () => {
        sendEmailMock.mockClear()
    })

    afterAll(() => {
        app.close()
    })

    it('auth/registration (POST) should register user and add him to the db', async () => {


        await userAuthTestsHelper.registerUserDefault(
            'TestUser',
            '123123123',
            'someEmail@example.com'
        )

        expect(sendEmailMock).toHaveBeenCalledTimes(1)
    })

    it('auth/login (POST) should login user and return access and refresh token', async () => {
        const loginResponse = await userAuthTestsHelper.loginUserDefault(
            'TestUser',
            '123123123'
        )

        expect(loginResponse).toEqual({
            accessToken: expect.any(String),
            refreshToken: expect.any(String)
        })
    })

    it('auth/logout (POST) should logout user and delete session', async () => {
        const list = await userAuthTestsHelper.getUsersList()
        expect(list.length).toBe(1) // User from tests before

        await userAuthTestsHelper.registerUserDefault(
            'TestUser2',
            '12312312344',
            'someEmail2@example.com'
        )

        const {refreshToken} = await userAuthTestsHelper.loginUserDefault(
            'TestUser2',
            '12312312344'
        )

        const list2 = await userAuthTestsHelper.getUsersList()
        expect(list2.length).toBe(2)

        const sessionListBeforeLogout = await securityDevicesTestHelper.getDevicesList(refreshToken)
        expect(sessionListBeforeLogout.length).toBe(1)

        await userAuthTestsHelper.logout(refreshToken)

        await request(app.getHttpServer())
            .get('/security/devices')
            .set('Cookie', `refreshToken=${refreshToken}`)
            .expect(HttpStatus.UNAUTHORIZED)
    })
})