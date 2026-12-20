import { Test, TestingModule } from "@nestjs/testing"
import { ProductsService } from "./products.service"
import { UsersService } from "../users/users.service";
import { Product } from "./product.entity";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateProductDto } from "./dtos/create-product.dto";


describe("ProductsService", () => {
    let productsService: ProductsService;
    let productRepository:Repository<Product>;
    const REPOSITORY_TOKEN = getRepositoryToken(Product);
    const createProductDto:CreateProductDto = {
        title:"book",
        description:"about this book",
        price:50
    }

    // This is just dependancy injection
    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductsService,
                {
                    provide:UsersService,
                    useValue:{
                        getCurrentUser: jest.fn((userId)=>Promise.resolve({id:userId}))
                    }
                },
                {
                    provide:REPOSITORY_TOKEN,
                    useValue:{
                        create:jest.fn((dto:CreateProductDto)=>dto),
                        save:jest.fn((dto:CreateProductDto)=>Promise.resolve({...dto,id:1})),
                    }},
                
            ]
        }).compile();

        productRepository= module.get<Repository<Product>>(REPOSITORY_TOKEN);
        productsService = module.get<ProductsService>(ProductsService);
    });

    it("Should product service be defined",()=>{
        expect(productsService).toBeDefined();
    })
    it("Should product repository be defined",()=>{
        expect(productRepository).toBeDefined();
    })

    //Create new product test
    describe("createProduct",()=>{
        it("Should call 'create' method in product repository",async ()=>{
            await productsService.createProduct(1,createProductDto);
            expect(productRepository.create).toHaveBeenCalled();
            expect(productRepository.create).toHaveBeenCalledTimes(1);
        })

         it("Should call 'save' method in product repository",async ()=>{
            await productsService.createProduct(1,createProductDto);
            expect(productRepository.save).toHaveBeenCalled();
            expect(productRepository.save).toHaveBeenCalledTimes(1);
        })

         it("Should create new product",async ()=>{
            const result =await productsService.createProduct(1,createProductDto);
            expect(result).toBeDefined();
            expect(result.title).toBe("book");
            expect(result.description).toBe("about this book");
            expect(result.price).toBe(50);
            expect(result.id).toBe(1);

        })
    })
})