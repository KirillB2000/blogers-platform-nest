import { HttpStatus, INestApplication } from "@nestjs/common"
import request from 'supertest'
import { initTestsSettings } from "../utils/init-settings.js"
import { BlogTestsHelpers } from "./blogs.test-helper.js"
import { Server } from "http"


describe ('Blogs controller (e2e)', () => {
    let blogTestsHelper: BlogTestsHelpers
    let app: INestApplication
    let httpServer: Server

    beforeAll(async () => {
        ({ app, blogTestsHelper, httpServer } = await initTestsSettings())
    })

    afterAll(async () => {
        await app.close()
    })

    it('sa/blogs (POST) should create blog with correct input data', async () => {
        const response = await blogTestsHelper.createBlogDefault(
            'blogName',
            'some blog descroption',
            'https://www.someSite.com'
        )

        expect(response.name).toBe('blogName')
    })

    it('/blogs (GET) should get blog list', async () => {
        await request(httpServer)
            .get('/blogs')
            .expect(HttpStatus.OK)
    })
})