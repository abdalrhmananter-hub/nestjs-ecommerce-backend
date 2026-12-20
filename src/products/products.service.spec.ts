import { Test, TestingModule } from "@nestjs/testing"
import { ProductsService } from "./products.service"
import { UsersService } from "../users/users.service";
import { Product } from "./product.entity";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateProductDto } from "./dtos/create-product.dto";
import { AssertionError } from "assert/strict";
import { UpdateProductDTO } from "./dtos/update-product.dto";
type ProductTestType = { id: number, title: string, price: number };
type Options = { where: { title?: string, minPrice?: number, maxPrice?: number } };
type FindOneParam = { where: { id: number } };

describe("ProductsService", () => {
    let productsService: ProductsService;
    let productRepository: Repository<Product>;
    const REPOSITORY_TOKEN = getRepositoryToken(Product);
    const createProductDto: CreateProductDto = {
        title: "book",
        description: "about this book",
        price: 50
    }

    let products: ProductTestType[];

    // This is just dependancy injection
    beforeEach(async () => {
        products = [
            { id: 1, title: "p1", price: 10 },
            { id: 2, title: "p2", price: 20 },
            { id: 3, title: "p3", price: 30 },
            { id: 4, title: "p4", price: 40 },
        ]
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ProductsService,
                {
                    provide: UsersService,
                    useValue: {
                        getCurrentUser: jest.fn((userId) => Promise.resolve({ id: userId }))
                    }
                },
                {
                    provide: REPOSITORY_TOKEN,
                    useValue: {
                        create: jest.fn((dto: CreateProductDto) => dto),
                        save: jest.fn((dto: CreateProductDto) => Promise.resolve({ ...dto, id: 1 })),
                        find: jest.fn((options?: Options) => {
                            if (options?.where.title) return Promise.resolve([products[0], products[1]]);
                            return Promise.resolve(products);
                        }),
                        findOne: jest.fn((param: FindOneParam) => { return Promise.resolve(products.find((p => p.id === param.where.id))) }),
                        remove:jest.fn((product:Product)=>{
                            const index = products.indexOf(product);
                            if(index!== -1)
                                return Promise.resolve(products.splice(index,1));
                            
                        })

                    }
                },

            ]
        }).compile();

        productRepository = module.get<Repository<Product>>(REPOSITORY_TOKEN);
        productsService = module.get<ProductsService>(ProductsService);
    });

    it("Should product service be defined", () => {
        expect(productsService).toBeDefined();
    })
    it("Should product repository be defined", () => {
        expect(productRepository).toBeDefined();
    })

    //Create new product test
    describe("createProduct()", () => {
        it("Should call 'create' method in product repository", async () => {
            await productsService.createProduct(1, createProductDto);
            expect(productRepository.create).toHaveBeenCalled();
            expect(productRepository.create).toHaveBeenCalledTimes(1);
        })

        it("Should call 'save' method in product repository", async () => {
            await productsService.createProduct(1, createProductDto);
            expect(productRepository.save).toHaveBeenCalled();
            expect(productRepository.save).toHaveBeenCalledTimes(1);
        })

        it("Should create new product", async () => {
            const result = await productsService.createProduct(1, createProductDto);
            expect(result).toBeDefined();
            expect(result.title).toBe("book");
            expect(result.description).toBe("about this book");
            expect(result.price).toBe(50);
            expect(result.id).toBe(1);

        })
    })

    //Get all prodcuts tests
    describe("getAll()", () => {
        it("should call 'find' method in product repository", async () => {
            await productsService.getAll();
            expect(productRepository.find).toHaveBeenCalled();
            expect(productRepository.find).toHaveBeenCalledTimes(1);
        })

        it("should return 2 products if an argument passed", async () => {
            const result = await productsService.getAll("book", "10");
            expect(result).toBeDefined();
            expect(result).toHaveLength(2);
        })

        it("should return 4 products if no argument passed", async () => {
            const result = await productsService.getAll();
            expect(result).toBeDefined();
            expect(result).toHaveLength(4);
            expect(result).toBe(products)
        })
    })

    //Get single product by id tests
    describe("getOneBy()", () => {
        it("should call 'findOne' method in product repository", async () => {
            await productsService.getOneBy(1);
            expect(productRepository.findOne).toHaveBeenCalled();
            expect(productRepository.findOne).toHaveBeenCalledTimes(1);
        })

        it(" should return a product with a given id ", async () => {
            const product = await productsService.getOneBy(1);
            expect(product).toMatchObject(products[0]);
        })

        it(" should throw not found exception if product is not found ", async () => {
            expect.assertions(1);
            try {
                await productsService.getOneBy(20);
            } catch (error) {
                expect(error).toMatchObject({message:"product not found"});
            }
        })


    })

    //Update single product by id
    describe("updateOneBy()",()=>{
        const title="updated title"
        it("Should call 'save' method from productRepository and update the product",async()=>{
            const result =await productsService.updateOneBy(1,{title});
            expect(productRepository.save).toHaveBeenCalled();
            expect(productRepository.save).toHaveBeenCalledTimes(1);
            expect(result.title).toBe(title)

        })

        it(" should throw not found exception if product is not found ", async () => {
            expect.assertions(1);
            try {
                await productsService.updateOneBy(20,{title});
            } catch (error) {
                expect(error).toMatchObject({message:"product not found"});
            }
        })
    })

    //Delete single product by id
    describe("delete()",()=>{
        it("should call 'remove' method in product repository", async ()=>{
            await productsService.delete(1);
            expect(productRepository.remove).toHaveBeenCalled();
            expect(productRepository.remove).toHaveBeenCalledTimes(1);

        })
        it("should remove product and reutrn success message", async ()=>{
            const result = await productsService.delete(1);
            expect(result).toMatchObject({message:"product is deleted successfully"})
        })

        it("should throw not found exception if product is not found ", async () => {
            expect.assertions(1);
            try {
                await productsService.delete(20);
            } catch (error) {
                expect(error).toMatchObject({message:"product not found"});
            }
        })


    })
})