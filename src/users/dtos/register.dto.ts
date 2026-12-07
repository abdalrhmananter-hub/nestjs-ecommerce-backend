import { IsEmail, IsNotEmpty, IsString, Length, MaxLength, MinLength } from "class-validator";

export class RegisterDto{

    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email:string;

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password:string;

    @IsString()
    @IsNotEmpty()
    @Length(2,150)
    username:string;
}