import { Test, TestingModule } from "@nestjs/testing"
import { AppModule } from "../../src/app.module.js"
import { BasicAuthTest } from "./basic-auth-test.js"
import { HttpStatus, INestApplication } from "@nestjs/common"
import { appSetup } from "../../src/setup/app.setup.js"
import request from 'supertest'
import { BlogTestsHelpers } from "../blogs/blogs.test-helper.js"
import { PostTestsHelpers } from "../posts/posts.test-helper.js"
import { UserAuthTestsHelper } from "../users-auth/user-auth.test-helper.js"
import { CommentTestsHelpers } from "../comments/comments.test-helper.js"
import { SecurityDeviceTestsHelper } from "../users-auth/security-devices.test-helper.js"
import { Server } from "http"
import { JwtService } from "@nestjs/jwt"
import { EmailService } from "../../src/modules/notification/email.service.js"

export const initTestsSettings = async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
        providers: [BasicAuthTest]
    }).compile()

    const app: INestApplication<Server> = moduleFixture.createNestApplication() // <Server> for httpServer type
    appSetup(app)

    await app.init();

    const httpServer: Server = app.getHttpServer()

    await request(httpServer).delete('/testing/all-data').expect(HttpStatus.NO_CONTENT)

    const basicAuthTest = moduleFixture.get<BasicAuthTest>(BasicAuthTest)
    const blogTestsHelper = new BlogTestsHelpers(app, basicAuthTest)
    const postTestsHelper = new PostTestsHelpers(app, basicAuthTest)
    const commentTestsHelper = new CommentTestsHelpers(app)
    const userAuthTestsHelper = new UserAuthTestsHelper(app, basicAuthTest)
    const securityDevicesTestHelper = new SecurityDeviceTestsHelper(app)
    const jwtService = app.get<JwtService>(JwtService)
    const emailService = moduleFixture.get<EmailService>(EmailService)

    return {
        app,
        httpServer,
        basicAuthTest,
        blogTestsHelper,
        postTestsHelper,
        commentTestsHelper,
        userAuthTestsHelper,
        securityDevicesTestHelper,
        jwtService,
        emailService
    }
}