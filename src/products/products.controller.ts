import {
   Controller, Get, Post, Body, Param,
   Put, Delete, ParseIntPipe,
   UseGuards,
   Query,
} from "@nestjs/common";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDTO } from "./dtos/update-product.dto";
import { ProductsService } from "./products.service";
import { AuthRolesGuard } from "../users/guards/auth-roles.guard";
import { CurrentUser } from "../users/decorators/current-user.decorator";
import type { JWTPayloadType } from "../utils/types";
import { Roles } from "../users/decorators/user-role.decorator";
import { UserType } from "../utils/enums";
import { ApiTags,ApiQuery,ApiOperation, ApiResponse ,ApiSecurity } from "@nestjs/swagger";
import { SkipThrottle, Throttle } from "@nestjs/throttler";



@Controller("api/products/")
@ApiTags("Products Group")
export class ProductsController {

   constructor(private readonly productsService: ProductsService) { }
   /*
   you can use this way ^ or this way v
    private productsService: ProductsService;
    constructor(productsService:ProductsService){
      this.productsService = productsService;
    }
    */
   // POST: ~/api/products
   @Post()
   @Throttle({default:{limit:5 , ttl:10000}})
   @Roles(UserType.ADMIN)
   @UseGuards(AuthRolesGuard)
   @ApiSecurity('bearer')
   public createNewProduct(@CurrentUser() payLoad: JWTPayloadType, @Body() body: CreateProductDto) {
      return this.productsService.createProduct(payLoad.id, body);
   }

   //GET: ~/api/products
   @Get()
   @ApiOperation({summary:"Get a collection of porducts"})
   @ApiResponse({status:200 , description:"Product fetched successfully"})
   @ApiQuery({
      name:"title",
      required:false,
      type:'string',
      description:'Search based on product title'

   })
   @ApiQuery({
      name:"minPrice",
      required:false,
      type:'string',
      description:'Minmum price',
      example:"10"

   })
   @ApiQuery({
      name:"maxPrice",
      required:false,
      type:'string',
      description:'Maximum price',
      example:"200"

   })
   public getAllProducts(
      @Query('title') title?: string,
      @Query('minPrice') minPrice?:string,
      @Query('maxPrice') maxPrice?:string

   ) {
      return this.productsService.getAll(title,minPrice,maxPrice);
   }

   //GET: ~/api/products/:id
   @Get(":id")
   @SkipThrottle()
   public getSingleProduct(@Param("id", ParseIntPipe) id: number) {
      return this.productsService.getOneBy(id);
   }

   //PUT: ~/api/products/:id
   @Put(":id")
   @Roles(UserType.ADMIN)
   @UseGuards(AuthRolesGuard)
   @ApiSecurity('bearer')
   public updateSingleProduct(@Param("id", ParseIntPipe) id: number, @Body() body: UpdateProductDTO) {
      return this.productsService.updateOneBy(id, body);
   }

   //DELETE: ~/api/products/:id
   @Delete(":id")
   @Roles(UserType.ADMIN)
   @UseGuards(AuthRolesGuard)
   @ApiSecurity('bearer')
   public deleteSingleProduct(@Param("id", ParseIntPipe) id: number) {
      return this.productsService.delete(id);
   }
}