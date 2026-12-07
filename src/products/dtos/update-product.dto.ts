import { IsNotEmpty, IsOptional, IsString, Length, Min, MinLength } from 'class-validator'

export class UpdateProductDTO{
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    title?:string;

    @IsString()
    @IsOptional()
    @MinLength(5)
    description:string;

    
    @IsOptional()
    @IsNotEmpty()
    @Min(0)
    price?:number;
}