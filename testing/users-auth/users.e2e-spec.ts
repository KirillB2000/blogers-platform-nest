import { HttpStatus, INestApplication } from "@nestjs/common"
import { App } from "supertest/types.js"
import request from 'supertest';
import { BasicAuthTest } from "../utils/basic-auth-test.js"
import { initTestsSettings } from "../utils/init-settings.js"
import { Server } from "http";

describe('UsersController (e2e)', () => {
    let app: INestApplication<App>
    let basicAuthTest: BasicAuthTest
    let httpServer: Server

    beforeAll(async () => {
        ({ basicAuthTest, app, httpServer } = await initTestsSettings())
    })

    beforeEach(async () => {
        // Очистка всех коллекций перед каждым тестом для изоляции
        await request(httpServer).delete('/testing/all-data').expect(HttpStatus.NO_CONTENT)
    })

    afterAll(async () => {
        await app.close()
    })

    it('/sa/users (POST) should create user with input data', async () => {
        const response = await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser',
                email: 'firstTU@example.com',
                password: '123123123'
            })

        await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser2',
                email: 'firstTU@example2.com',
                password: '123123123'
            })

        expect(response.status).toBe(201)
        expect(response.body.login).toBe('fTestUser')
        expect(response.body.email).toBe('firstTU@example.com')
    })

    it('/sa/users (GET) should retrieve all users', async () => {
        // Create two users before getting them
        const res1 = await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser',
                email: 'firstTU@example.com',
                password: '123123123'
            })
        expect(res1.status).toBe(201)

        const res2 = await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser2',
                email: 'firstTU@example2.com',
                password: '123123123'
            })
        expect(res2.status).toBe(201)

        const response = await request(app.getHttpServer())
            .get('/sa/users?pageNumber=1&pageSize=2')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())

        expect(response.body.items.length).toBe(2)
        expect(response.body.totalCount).toBe(2)
        expect(response.body.pagesCount).toBe(1)

    })

    it('/sa/users/:id (DELETE) should delete user by id', async () => {
        // Create two users before deleting
        const res1 = await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser',
                email: 'firstTU@example.com',
                password: '123123123'
            })
        expect(res1.status).toBe(201)

        const res2 = await request(app.getHttpServer())
            .post('/sa/users')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .send({
                login: 'fTestUser2',
                email: 'firstTU@example2.com',
                password: '123123123'
            })
        expect(res2.status).toBe(201)

        const responseBeforeDelete = await request(app.getHttpServer())
            .get('/sa/users?pageNumber=1&pageSize=2')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())

        expect(responseBeforeDelete.body.items.length).toBe(2)
        expect(responseBeforeDelete.body.totalCount).toBe(2)
        expect(responseBeforeDelete.body.pagesCount).toBe(1)

        const user1Id = responseBeforeDelete.body.items[0].id
        const user2Id = responseBeforeDelete.body.items[1].id

        await request(app.getHttpServer())
            .delete(`/sa/users/${user1Id}`)
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .expect(204)

        await request(app.getHttpServer())
            .delete(`/sa/users/${user2Id}`)
            .set('Authorization', basicAuthTest.generateBasicAuthToken())
            .expect(204)

        const responseAfterDelete = await request(app.getHttpServer())
            .get('/sa/users?pageNumber=1&pageSize=2')
            .set('Authorization', basicAuthTest.generateBasicAuthToken())

        expect(responseAfterDelete.body.items.length).toBe(0)
        expect(responseAfterDelete.body.totalCount).toBe(0)
        expect(responseAfterDelete.body.pagesCount).toBe(0)

    })
})