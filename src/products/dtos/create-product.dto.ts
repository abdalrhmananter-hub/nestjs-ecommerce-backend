import {IsString , IsNumber, IsNotEmpty, Length, Min, IsOptional, MinLength} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto{
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    @ApiProperty({description:"title of the product"})
    title:string;

    @IsString()
    @IsOptional()
    @MinLength(5)
    @ApiProperty()
    description:string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    @ApiProperty({description:"the Price of the product",example:"10"})
    price:number;
}