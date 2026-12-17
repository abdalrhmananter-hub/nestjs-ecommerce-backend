import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length, MaxLength, MinLength } from "class-validator";
import { UserType } from "../../utils/enums";

export class RegisterDto{

    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email:string;

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password:string;

    @IsEnum(UserType)
    @IsOptional()
    userType?:UserType = UserType.NORMAL_USER;

    @IsString()
    @IsNotEmpty()
    @Length(2,150)
    username:string;
}