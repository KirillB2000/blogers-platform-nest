import { configModule } from './dynamic-config-module.js';
import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module.js';
import { CommentsModule } from './modules/bloggers-platform/comments/comments.module.js';
import { PostsModule } from './modules/bloggers-platform/posts/posts.module.js';
import { BlogsModule } from './modules/bloggers-platform/blogs/blogs.module.js';
import { TestingModule } from './modules/testing/testing.module.js';
import { AppController } from './app.controller.js';
import { UserAccountsModule } from './modules/user-accounts/user-accounts.module.js';
import { NotificationModule } from './modules/notification/notification.module.js';
import { seconds, ThrottlerModule } from '@nestjs/throttler'
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreConfig, Environments } from './core/core.config.js';

const testingModule = []

if (process.env.NODE_ENV === 'testing') {
  testingModule.push(TestingModule)
}

@Module({
  imports: [
    CoreModule,
    configModule,

    TypeOrmModule.forRootAsync({
      inject: [CoreConfig],
      useFactory: (coreConfig: CoreConfig) => ({
        type: 'postgres',
        host: coreConfig.postgresHost,
        port: coreConfig.postgresPort,
        username: coreConfig.postgresUser,
        password: coreConfig.postgresPassword,
        database: coreConfig.postgresDbName,
        autoLoadEntities: true,
        synchronize: coreConfig.env !== Environments.PRODUCTION && coreConfig.env !== Environments.STAGING,
        logging: true
      })
    }),

    ThrottlerModule.forRoot([{ ttl: seconds(10), limit: 5  }]),
    CqrsModule.forRoot(),
    UserAccountsModule,
    CommentsModule,
    PostsModule,
    BlogsModule,
    NotificationModule,

    ...testingModule
  ],
  controllers: [AppController],
})
export class AppModule {}
