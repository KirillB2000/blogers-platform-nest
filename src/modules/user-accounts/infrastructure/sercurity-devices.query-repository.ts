import { Injectable } from "@nestjs/common";
import { DevicesViewModel } from "../api/viewDto/devices.view-dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SecurityDevice } from "../domain/security-devices.entity.js";


@Injectable()
export class SecurityDevicesQueryRepository {
    constructor (
        @InjectRepository(SecurityDevice)
        private securityDevicesRepo: Repository<SecurityDevice>
    ) {}

    async getAll (
        userId: number
    ): Promise<DevicesViewModel[]> { 
        const sessions = await this.securityDevicesRepo.findBy({ userId })

        const DevicesVM = sessions.map(session => DevicesViewModel.mapToView(session))

        return DevicesVM
    }

}