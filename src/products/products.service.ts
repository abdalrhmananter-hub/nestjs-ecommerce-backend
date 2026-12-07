import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDTO } from "./dtos/update-product.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Product } from "./product.entity";
import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";



@Injectable()
export class ProductsService {

    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
        private readonly config: ConfigService
    ){}

        //Create Product 
        public createProduct(dto:CreateProductDto)
        {
            const newProduct  = this.productRepository.create(dto);
            return this.productRepository.save(newProduct);
        }
    
       //get all products
        public getAll(){
            return this.productRepository.find();
        }
      
        //get single product by ID
        public async getOneBy( id:number){
            const product = await this.productRepository.findOne({where:{id}})
            if(!product) throw new NotFoundException("product not found");
            return product;
        }
    
        //update single Product
        public async updateOneBy( id:number, dto:UpdateProductDTO){
            // const product = await this.productRepository.find({where:{id}});
            // if(!product) throw new NotFoundException('product not found');
            const product = await this.getOneBy(id);
            product.title = dto.title ?? product.title;
            product.description = dto.description ?? product.description;
            product.price = dto.price ?? product.price;

            return this.productRepository.save(product);

        }
    
        //Delet single product
        public async delete(id:number){
           const product =  await this.getOneBy(id);
           await this.productRepository.remove(product);
           return {message:"product is deleted successfully"}

        }
}