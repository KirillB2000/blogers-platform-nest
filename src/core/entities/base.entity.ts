import { 
    CreateDateColumn, 
    PrimaryGeneratedColumn, 
    UpdateDateColumn 
} from "typeorm"

export abstract class BaseDbEntity {
    @PrimaryGeneratedColumn()
    id: number

    @CreateDateColumn({name: 'created_at', type: 'timestamptz'})
    createdAt: Date

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) // Paste date of update in database automatically after calling save()
    updatedAt: Date
}