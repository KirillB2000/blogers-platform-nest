import { INestApplication } from "@nestjs/common"
import { App } from "supertest/types.js"
import { UserAuthTestsHelper } from "./user-auth.test-helper.js"
import { SecurityDeviceTestsHelper } from "./security-devices.test-helper.js"
import { initTestsSettings } from "../utils/init-settings.js"

describe('SecurityDevicesController (e2e)', () => {
    let app: INestApplication<App>
    let userAuthTestsHelper: UserAuthTestsHelper
    let securityDevicesTestHelper: SecurityDeviceTestsHelper

    beforeAll(async () => {
        ({ app, userAuthTestsHelper, securityDevicesTestHelper } = await initTestsSettings())
    })

    afterAll(() => {
        app.close()
    })

    it('security/devices (GET) Get devices list', async () => {
        await userAuthTestsHelper.registerUserDefault('testLogin', '123123123', 'testLogin@example.com')

        const loginResponse = await userAuthTestsHelper.loginUserDefault('testLogin', '123123123')

        const list = await securityDevicesTestHelper.getDevicesList(loginResponse.refreshToken)

        expect(list).toHaveLength(1)
    })
})