import { IsIn } from 'class-validator';

export class UpdatePreferencesDto {
    @IsIn(['Arabic', 'English'])
    language!: 'Arabic' | 'English';

    @IsIn(['Professional', 'Friendly'])
    tone!: 'Professional' | 'Friendly';
}