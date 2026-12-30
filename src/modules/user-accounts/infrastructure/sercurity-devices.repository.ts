import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from "typeorm";
import { SecurityDevice } from "../domain/security-devices.entity.js";


@Injectable()
export class SecurityDevicesRepository {

    constructor (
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
        await this.securityDevicesRepo.delete({
            userId,
            deviceId: Not(deviceId)
        })
    }

    async findByDeviceId (
        deviceIdParam: string
    ): Promise<SecurityDevice | null> {
        const session = await this.securityDevicesRepo.findOneBy({ deviceId: deviceIdParam })

        return session
    }

    async deleteByDeviceId(
        deviceId: string
    ): Promise<void> {
        await this.securityDevicesRepo.delete({ deviceId })
    }
}