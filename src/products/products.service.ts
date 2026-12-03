import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDTO } from "./dtos/update-product.dto";


type ProductType = { id: number, title: string, price: number }

@Injectable()
export class ProductsService {

    
    private products: ProductType[] = [
        { id: 1, title: 'book1', price: 10 },
        { id: 2, title: 'pen', price: 5 },
        { id: 3, title: 'laptop', price: 400 },
    ]

        //Create Product 
        public createProduct({title,price}:CreateProductDto)
        {
            const newProduct : ProductType ={
                id:this.products.length + 1,
                title,
                price
            }
    
            this.products.push(newProduct);
            return{newProduct , AllProducts: this.products}
    
        }
    
       //get all products
        public getAll(){
            const products = this.products;
            
            
            return products;
        }
      
        //get single product by ID
        public getOneBy( id:number){
            const product = this.products.find(p=> p.id === id);
            if(!product) throw new NotFoundException("Product not found");
            return product;
        }
    
        //update single Product
        public updateOneBy( id:number, UpdateProductDto:UpdateProductDTO){
            const product = this.products.find(p=> p.id === id);
            if(!product) throw new NotFoundException("Product not found");
            console.log(UpdateProductDto);
            return{message:'Product was updated successfully with id: '+ id}
        }
    
        //Delet single product
        public delete(id:number){
            const product = this.products.find(p=> p.id === id)
            if(!product) throw new NotFoundException("Product not found");
            return {message:"Product was deleted successfully with id: " + id};
        }
}