import { Test, TestingModule } from "@nestjs/testing"
import { ProductsService } from "./products.service"
import { UsersService } from "../users/users.service";
import { Product } from "./product.entity";
import { getRepositoryToken } from "@nestjs/typeorm";

describe("ProductsSerivce", () => {
    let productsService: ProductsService;

    // This is just dependancy injection
    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductsService,
                {provide:getRepositoryToken(Product),useValue:{}},
                {provide:UsersService,useValue:{}},
                
            ]
        }).compile();

        productsService = module.get<ProductsService>(ProductsService);
    });

    it("Should product service be defined",()=>{
        expect(productsService).toBeDefined();
    })
})