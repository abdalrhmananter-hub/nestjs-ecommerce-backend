import {IsString , IsNumber, IsNotEmpty, Length, Min} from 'class-validator'

export class CreateProductDto{
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    title:string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price:number;
}