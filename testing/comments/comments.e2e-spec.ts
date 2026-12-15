import { HttpStatus, INestApplication } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { UserAuthTestsHelper } from "../users-auth/user-auth.test-helper.js"
import { BlogTestsHelpers } from "../blogs/blogs.test-helper.js"
import { PostTestsHelpers } from "../posts/posts.test-helper.js"
import request from 'supertest'
import { initTestsSettings } from "../utils/init-settings.js"
import { Server } from "http"

describe ('Comments controller (e2e)', () => {
    let app: INestApplication
    let jwtService: JwtService
    let userAuthTestsHelper: UserAuthTestsHelper
    let blogTestsHelper: BlogTestsHelpers
    let postTestsHelper: PostTestsHelpers
    let httpServer: Server

    beforeAll(async () => {
        ({app, jwtService, userAuthTestsHelper, blogTestsHelper, postTestsHelper, httpServer } = await initTestsSettings())
    })

    beforeEach(async () => {
        await request(httpServer).delete('/testing/all-data').expect(HttpStatus.NO_CONTENT)
    })

    afterAll(async () => {
        await app.close()
    })

    it('/comments/:commentId (PUT) should not update existing post with 403 exception', async () => {
        const user1 = await userAuthTestsHelper.createUserDefault(
            'tComLogin',
            '123123123',
            'tComLogin@example.com'
        )

        const user2 = await userAuthTestsHelper.createUserDefault(
            'tComLogin2',
            '123123123',
            'tComLogin2@example.com'
        )

        const blog = await blogTestsHelper.createBlogDefault(
            'blogName',
            'some blog descroption',
            'https://www.someSite.com'
        )

        const post = await postTestsHelper.createPostDefault(
            'testTitle',
            'testShortDescr',
            'testContent',
            blog.id
        )

        const tokenUsr1 = jwtService.sign(
            { sub: user1.id },
            {
                secret: process.env.JWT_ACCESS_SECRET || 'fallback-access-secret',
                expiresIn: '5m'
            }
        )

        const tokenUsr2 = jwtService.sign(
            { sub: user2.id },
            {
                secret: process.env.JWT_ACCESS_SECRET || 'fallback-access-secret',
                expiresIn: '5m'
            }
        )

        const commentOfFirstUser = await postTestsHelper.createCommentForPostDefault(
            'testContenttestContenttestContenttestContent',
            post.id,
            tokenUsr1
        )

        await request(app.getHttpServer())
            .put(`/comments/${commentOfFirstUser.id}`)
            .set('Authorization', `Bearer ${tokenUsr2}`)
            .send({
                content: 'NewtestContenttestContenttestContenttestContentNew'
            })
            .expect(HttpStatus.FORBIDDEN)
    })

    it('/comments/:commentId (DELETE) should not delete existing post with 403 exception', async () => {
        
        const user1 = await userAuthTestsHelper.createUserDefault(
            'tComLogin',
            '123123123',
            'tComLogin@example.com'
        )

        const user2 = await userAuthTestsHelper.createUserDefault(
            'tComLogin2',
            '123123123',
            'tComLogin2@example.com'
        )

        const blog = await blogTestsHelper.createBlogDefault(
            'blogName',
            'some blog descroption',
            'https://www.someSite.com'
        )

        const post = await postTestsHelper.createPostDefault(
            'testTitle',
            'testShortDescr',
            'testContent',
            blog.id
        )

        const tokenUsr1 = jwtService.sign(
            { sub: user1.id },
            {
                secret: process.env.JWT_ACCESS_SECRET || 'fallback-access-secret',
                expiresIn: '5m'
            }
        )

        const tokenUsr2 = jwtService.sign(
            { sub: user2.id },
            {
                secret: process.env.JWT_ACCESS_SECRET || 'fallback-access-secret',
                expiresIn: '5m'
            }
        );

        const commentOfFirstUser = await postTestsHelper.createCommentForPostDefault(
            'testContenttestContenttestContenttestContent',
            post.id,
            tokenUsr1
        )

        await request(app.getHttpServer())
            .delete(`/comments/${commentOfFirstUser.id}`)
            .set('Authorization', `Bearer ${tokenUsr2}`)
            .expect(HttpStatus.FORBIDDEN)
    })

    it('/comments/:commentId/like-status (PUT) make likes and dislikes operations', async () => {
        
    })
})