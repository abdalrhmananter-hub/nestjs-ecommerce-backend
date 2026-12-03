import { Controller,Get, Post , Body, Param,
         Put, Delete, ParseIntPipe,} from "@nestjs/common";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDTO } from "./dtos/update-product.dto";
import { ProductsService } from "./products.service";



@Controller("api/products/")
export class ProductsController{

   constructor(private readonly productsService:ProductsService){}
   /*
   you can use this way ^ or this way v
    private productsService: ProductsService;
    constructor(productsService:ProductsService){
      this.productsService = productsService;
    }
    */
    // POST: ~/api/products
    @Post()
    public createNewProduct(@Body()
     body:CreateProductDto){
       
        return this.productsService.createProduct(body);

    }

    //GET: ~/api/products
    @Get()
    public getAllProducts(){
       return this.productsService.getAll();
    }
    //GET: ~/api/products/:id

    @Get(":id")
    public getSingleProduct(@Param("id", ParseIntPipe) id:number){
       return this.productsService.getOneBy(id);
    }

    @Put(":id")
    public updateSingleProduct(@Param("id", ParseIntPipe) id:number, @Body() body:UpdateProductDTO){
        return this.productsService.updateOneBy(id,body);
    }

    @Delete(":id")
    public deleteSingleProduct(@Param("id", ParseIntPipe) id:number){
       return this.productsService.delete(id);
    }
}