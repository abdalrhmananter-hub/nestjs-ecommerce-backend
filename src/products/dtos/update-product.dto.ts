import { IsNotEmpty, IsOptional, IsString, Length, Min, MinLength } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger';
export class UpdateProductDTO{
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    @Length(2,150)
    @ApiPropertyOptional()
    title?:string;

    @IsString()
    @IsOptional()
    @MinLength(5)
    @ApiPropertyOptional()
    description?:string;

    
    @IsOptional()
    @IsNotEmpty()
    @Min(0)
    @ApiPropertyOptional()
    price?:number;
}