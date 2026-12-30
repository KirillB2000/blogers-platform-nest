import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./user.entity.js";
import { ForbiddenException } from "@nestjs/common";


@Entity('sessions')
export class SecurityDevice {
    @PrimaryGeneratedColumn({name: 'id'})
    id: number

    @Column({ name: 'user_id', type: 'integer'})
    userId: number

    @Column({ name: 'device_id', type: 'varchar', unique: true })
    deviceId: string

    @Column({ name: 'last_active_date', type: 'bigint' })
    lastActiveDate: string

    @Column({ type: 'varchar' })
    title: string

    @Column({ type: 'varchar' })
    ip: string

    @Column({ name: 'expiration_date', type: 'timestamptz' })
    expirationDate: Date

    @ManyToOne(() => User, undefined, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({name: 'user_id'})
    user: User

    
    static createInstance(
        userId: number,
        deviceId: string,
        lastActiveDate: number,
        title: string,
        ip: string,
        expirationDate: Date,
    ): SecurityDevice {
        const securityDevice = new SecurityDevice();

        securityDevice.userId = userId;
        securityDevice.deviceId = deviceId;
        securityDevice.lastActiveDate = lastActiveDate.toString();
        securityDevice.title = title;
        securityDevice.ip = ip;
        securityDevice.expirationDate = expirationDate;

        return securityDevice;
    }

    updateSession(
        issuedAt: number, 
        expiredAt: Date
    ): void {

        this.lastActiveDate = issuedAt.toString()
        this.expirationDate = expiredAt

    }

    validateOwner(
        userId: number
    ): void {
        if (this.userId !== userId) {
            throw new ForbiddenException("You don't have permission to terminate this session")
        }
    }
}