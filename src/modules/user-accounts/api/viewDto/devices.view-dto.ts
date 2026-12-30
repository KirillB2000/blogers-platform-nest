import { SecurityDevice } from "../../domain/security-devices.entity.js"

export class DevicesViewModel {
    ip: string
    title: string
    lastActiveDate: string
    deviceId: string

    static mapToView (
        sessionsDb: SecurityDevice
    ): DevicesViewModel {
        return {
            ip: sessionsDb.ip,
            title: sessionsDb.title,
            lastActiveDate: new Date(Number(sessionsDb.lastActiveDate)).toISOString(),
            deviceId: sessionsDb.deviceId
        }
    }
}