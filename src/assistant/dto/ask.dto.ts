import { IsString, MinLength, MaxLength, IsOptional, IsUUID } from 'class-validator';

export class AskDto {
    @IsString()
    @MinLength(1)
    @MaxLength(4000)
    message!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(4000)
    @IsOptional()
    threadId!: string;

    @IsUUID()
    @IsString()
    @MinLength(1)
    @MaxLength(4000)
    @IsOptional()
    userId?: string;
}