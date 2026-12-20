import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { IsEnum, IsNotEmpty, IsNumber } from "class-validator";
import { configValidationUtility } from "./config-validation.utility.js";

export enum Environments {
    DEVELOPMENT = 'development',
    STAGING = 'staging',
    PRODUCTION = 'production',
    TESTING = 'testing'
}

@Injectable()
export class CoreConfig {

    @IsNumber(
        {},
        {
            message: 'Set Env variable PORT, example: 3000'
        }
    )
    port: number;

    @IsNotEmpty({
        message: 'Set Env variable ADMIN_USERNAME'
    })
    adminUsername: string

    @IsNotEmpty({
        message: 'Set Env variable ADMIN_PASSWORD'
    })
    adminPassword: string
    
    @IsEnum(
        Environments,
        {
            message: 'Should be fullfilled by value from terminal command'
        }
    )
    env: string

    @IsNotEmpty({
        message: 'Set Env variable IS_SWAGGER_ENABLED, should FALSE in production'
    })
    isSwaggerEnabled: boolean | null

    // postgress env variables

    @IsNotEmpty({
        message: 'Set Env variable POSTGRES_HOST'
    })
    postgresHost: string

    @IsNumber(
        {},
        {
            message: 'Set Env variable POSTGRES_PORT, example: 5432'
        }
    )
    postgresPort: number

    @IsNotEmpty({
        message: 'Set Env variable POSTGRES_USER'
    })
    postgresUser: string

    @IsNotEmpty({
        message: 'Set Env variable POSTGRES_PASSWORD'
    })
    postgresPassword: string

    @IsNotEmpty({
        message: 'Set Env variable POSTGRES_DATABASE'
    })
    postgresDbName: string

    constructor(
        private configService: ConfigService<any, true>
    ) {
        this.port = Number(this.configService.get('PORT'))
        this.adminUsername = this.configService.get('ADMIN_USERNAME')
        this.adminPassword = this.configService.get('ADMIN_PASSWORD')
        this.env = this.configService.get('NODE_ENV')

        this.postgresHost = this.configService.get('POSTGRES_HOST')
        this.postgresPort = Number(this.configService.get('POSTGRES_PORT'))
        this.postgresUser = this.configService.get('POSTGRES_USER')
        this.postgresPassword = this.configService.get('POSTGRES_PASSWORD')
        this.postgresDbName = this.configService.get('POSTGRES_DATABASE')

        this.isSwaggerEnabled = configValidationUtility.convertToBoolean(this.configService.get('IS_SWAGGER_ENABLED'))


        configValidationUtility.validateConfig(this);
    }
}