import { IsString, MaxLength, MinLength } from "class-validator";

export class DraftReplyDto {
    @IsString()
    @MinLength(1)
    @MaxLength(200)

    customerName: string;

    @IsString()
    @MinLength(1)
    @MaxLength(200)
    issue: string;

    @IsString()
    @MinLength(1)
    @MaxLength(200)
    tone: string
}