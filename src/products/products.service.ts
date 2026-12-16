import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDTO } from "./dtos/update-product.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Product } from "./product.entity";
import { Repository , Like ,Between } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { UsersService } from "../users/users.service";



@Injectable()
export class ProductsService {

    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
        private readonly config: ConfigService,
        private readonly usersService:UsersService
    ){}

      
        /**
         * Create new product 
         * @param userId id of the logged in user 
         * @param dto data for creating new product
         * @returns the created product from the database 
         */
        public async createProduct(userId:number,dto:CreateProductDto)
        {
            const user = await this.usersService.getCurrentUser(userId);
            const newProduct  = this.productRepository.create({
                ...dto,
                title:dto.title.toLowerCase(),
                user
            });
            return this.productRepository.save(newProduct);
        }
    
        /**
         * Get all products
         * @returns a collecion of products
         */
        public getAll(title?:string,minPrice?:string,maxPrice?:string){
            const filters = {
                ...(title?{title:Like(`%${title.toLowerCase()}%`)}:{}),
                ...(minPrice&&maxPrice?{price: Between(parseInt(minPrice),parseInt(maxPrice))}:{})
            }
            return this.productRepository.find({where:filters});
        }
      
        /**
         * Get on product by its id
         * @param id The id of the product
         * @returns product from database
         */
        public async getOneBy( id:number){
            const product = await this.productRepository.findOne({where:{id}})
            if(!product) throw new NotFoundException("product not found");
            return product;
        }
    
        /**
         * update Product
         * @param id The id of the product
         * @param dto data for updating the product
         * @returns updated product
         */
        public async updateOneBy( id:number, dto:UpdateProductDTO){
            const product = await this.getOneBy(id);
            product.title = dto.title ?? product.title;
            product.description = dto.description ?? product.description;
            product.price = dto.price ?? product.price;

            return this.productRepository.save(product);

        }
    
        /**
         * Delete product by its id
         * @param id The id of the product
         * @returns Success Message
         */
        public async delete(id:number){
           const product =  await this.getOneBy(id);
           await this.productRepository.remove(product);
           return {message:"product is deleted successfully"}

        }
}