import { HttpStatus, INestApplication } from "@nestjs/common";
import { BasicAuthTest } from "../utils/basic-auth-test.js";
import request from 'supertest'
import { CommentInputModel } from "../../src/modules/bloggers-platform/comments/api/inputDto/create-comment.input-dto.js";
import { PostViewModel } from "../../src/modules/bloggers-platform/posts/api/viewDto/post.view-dto.js";
import { CommentViewModel } from "../../src/modules/bloggers-platform/comments/api/viewDto/comments.view-dto.js";
import { BlogPostInputModel } from "../../src/modules/bloggers-platform/blogs/api/inputDto/blog-post.input-dto.js";

export class PostTestsHelpers {
    constructor (
        private app: INestApplication,
        private basicAuthTest: BasicAuthTest
    ) {}

    // STATIC DTO METHODS

    createPostDtoDefault (
        title: string,
        shortDescription: string,
        content: string,
    ): BlogPostInputModel {
        return {
            title,
            shortDescription,
            content
        }
    }

    static createCommentDtoDefault (
        content: string
    ): CommentInputModel {
        return {
            content
        }
    }

    // INSTANCE METHODS

    async createPostDefault (
        title: string,
        shortDescription: string,
        content: string,
        blogId: string
    ): Promise<PostViewModel> {
        const dto = this.createPostDtoDefault(
            title,
            shortDescription,
            content
        )

        const basicAuthToken = this.basicAuthTest.generateBasicAuthToken()

        const response = await request(this.app.getHttpServer())
            .post(`/sa/blogs/${blogId}/posts`)
            .set('Authorization', basicAuthToken)
            .send(dto)
            .expect(HttpStatus.CREATED)

        return response.body as PostViewModel
    }

    async createCommentForPostDefault (
        conent: string,
        postId: string,
        token: string
    ): Promise<CommentViewModel> {
        const dto = PostTestsHelpers.createCommentDtoDefault(conent)

        const response = await request(this.app.getHttpServer())
            .post(`/posts/${postId}/comments`)
            .set('Authorization', `Bearer ${token}`)
            .send(dto)
            .expect(HttpStatus.CREATED)

        return response.body as CommentViewModel
    }
}