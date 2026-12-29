import { Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { SessionDbRow, SessionSqlModel } from "../domain/sessions-model.js";
import { SecurityDevice } from "../domain/security-devices.entity.js";


@Injectable()
export class SecurityDevicesRepository {

    constructor (
        @InjectDataSource() 
        private dataSource: DataSource,

        @InjectRepository(SecurityDevice)
        private securityDevicesRepo: Repository<SecurityDevice>
    ) {}

    async save(
        session: SecurityDevice
    ): Promise<number> {
        const savedInfo = await this.securityDevicesRepo.save(session)

        return savedInfo.id
    }

    async findSession(
        issuedAt: number, 
        deviceId: string, 
        userId: number
    ): Promise<SecurityDevice | null> {
        const session = await this.securityDevicesRepo.findOneBy({
            lastActiveDate: issuedAt.toString(),
            deviceId,
            userId: userId
        })

        return session
    }

    async delete(
        userId: number, 
        deviceId: string, 
        issuedAt: number
    ): Promise<boolean> {
        const deletionResult = await this.securityDevicesRepo.delete({
            userId,
            deviceId,
            lastActiveDate: issuedAt.toString()
        })

        return (deletionResult.affected ?? 0) > 0
    }

    async deleteOtherSessions(
        userId: number, 
        deviceId: string
    ): Promise<void> {
        await this.dataSource.query(
            `
                DELETE FROM sessions
                WHERE user_id=$1 AND device_id != $2
            `,
            [userId, deviceId]
        )
    }

    async findByDeviceId (
        deviceIdParam: string
    ): Promise<SessionDbRow | null> {
        const sessionsDbRows: SessionDbRow[] = await this.dataSource.query(
            `
                SELECT *
                FROM sessions
                WHERE device_id=$1
            `,
            [deviceIdParam]
        )

        return sessionsDbRows[0] ?? null
    }

    async deleteByDeviceId(
        deviceId: string
    ): Promise<void> {
        await this.dataSource.query(
            `
                DELETE FROM sessions
                WHERE device_id=$1
            `,
            [deviceId]
        )
    }
}