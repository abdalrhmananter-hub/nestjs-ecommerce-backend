import {IsString , IsNumber, IsNotEmpty, Length, Min, IsOptional, MinLength} from 'class-validator'

export class CreateProductDto{
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    title:string;

    @IsString()
    @IsOptional()
    @MinLength(5)
    description:string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price:number;
}