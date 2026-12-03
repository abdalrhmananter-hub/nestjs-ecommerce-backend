import { IsNotEmpty, IsOptional, IsString, Length, Min } from 'class-validator'

export class UpdateProductDTO{
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    title?:string;

    @IsOptional()
    @IsNotEmpty()
    @Min(0)
    price?:number;
}