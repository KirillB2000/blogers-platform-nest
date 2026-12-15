import { INestApplication } from "@nestjs/common"
import { PostTestsHelpers } from "./posts.test-helper.js"
import { BlogTestsHelpers } from "../blogs/blogs.test-helper.js"
import { LikeStatus } from "../../src/core/types/like-statuses.js"
import { UserAuthTestsHelper } from "../users-auth/user-auth.test-helper.js"
import { JwtService } from "@nestjs/jwt"
import { initTestsSettings } from "../utils/init-settings.js"


describe ('Posts controller (e2e)', () => {
    let app: INestApplication

    let postTestsHelper: PostTestsHelpers
    let blogTestsHelper: BlogTestsHelpers
    let userAuthTestsHelper: UserAuthTestsHelper
    let jwtService: JwtService

    beforeAll(async () => {
        ({app, postTestsHelper, blogTestsHelper, userAuthTestsHelper, jwtService} = await initTestsSettings())
    })

    afterAll(async () => {
        await app.close()
    })

    it('/posts (POST) should create post with correct input data', async () => {

        const blog = await blogTestsHelper.createBlogDefault(
            'blogName',
            'some blog descroption',
            'https://www.someSite.com'
        )

        const response = await postTestsHelper.createPostDefault(
            'testTitle',
            'testShortDescr',
            'testConetent',
            blog.id
        )

        expect(response).toEqual({
            id: expect.any(String),
            title: "testTitle",
            shortDescription: "testShortDescr",
            content: "testConetent",
            blogId: blog.id,
            blogName: blog.name,
            createdAt: expect.any(String),
            extendedLikesInfo: {
                likesCount: 0,
                dislikesCount: 0,
                myStatus: LikeStatus.None,
                newestLikes: []
            }
        });
    })

    it ('/posts/${postId}/comments (POST) Should create new comment for specific post', async () => {
        const user = await userAuthTestsHelper.createUserDefault(
            'tComLogin',
            '123123123',
            'tComLogin@example.com'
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

        const loginResponse = await userAuthTestsHelper.loginUserDefault(user.email, '123123123')

        const comment = await postTestsHelper.createCommentForPostDefault (
            'testContenttestContenttestContenttestContent',
            post.id,
            loginResponse.accessToken
        )

        expect(comment).toEqual({
            id: expect.any(String),
            content: 'testContenttestContenttestContenttestContent',
            commentatorInfo: {
                userId: user.id,
                userLogin: user.login
            },
            createdAt: expect.any(String),
            likesInfo: {
                likesCount: 0,
                dislikesCount: 0,
                myStatus: LikeStatus.None
            }
        })
    })
})