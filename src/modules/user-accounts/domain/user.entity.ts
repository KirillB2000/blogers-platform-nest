import { Column, Entity, PrimaryGeneratedColumn } from "typeorm"

export const loginConstraints = {
    minLength: 3,
    maxLength: 10
}


export const passwordConstraints = {
    minLength: 6,
    maxLength: 20
}


//  TODO: waiting for typeorm entity

// In usecases:

// @InjectRepository(User)
// private userRepo: Repository<User>

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number

    @Column('varying character')
    login: string

    @Column('varying character')
    password_hash: string

    @Column('varying character')
    email: string

    
}