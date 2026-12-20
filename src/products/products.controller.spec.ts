import { Test,TestingModule } from "@nestjs/testing";
import { ProductsController } from "./products.controller";
import { ProductsService } from "./products.service";
import { ConfigService } from "@nestjs/config";
import { UsersService } from "../users/users.service";
import { JwtService } from "@nestjs/jwt";
import { JWTPayloadType } from "../utils/types";
import { UserType } from "../utils/enums";
import { CreateProductDto } from "./dtos/create-product.dto";
import { NotFoundException } from "@nestjs/common";
import { UpdateProductDTO } from "./dtos/update-product.dto";


type ProductTestType = { id: number, title: string, price: number };


describe("ProductsController",()=>{
    let productsContoller:ProductsController;
    let productsService:ProductsService;
    const currentUser:JWTPayloadType = {id:1,userType:UserType.ADMIN}
    const createProductDto:CreateProductDto= {
        title:"book",
        description:"about this book",
        price:10
    }

    let products:ProductTestType[];


    beforeEach(async()=>{
        products = [
            { id: 1, title: "book", price: 10 },
            { id: 2, title: "boook2", price: 20 },
            { id: 3, title: "p3", price: 30 },
            { id: 4, title: "p4", price: 40 },
        ]


        const module:TestingModule = await Test.createTestingModule({
            controllers:[ProductsController],
            providers:[
                {provide:ConfigService,useValue:{}},
                {provide:UsersService,useValue:{}},
                {provide:JwtService,useValue:{}},
                {
                    provide: ProductsService,
                    useValue: {
                        createProduct: jest.fn((userId:number,dto:CreateProductDto)=>Promise.resolve({...dto,id:1})),
                        getAll: jest.fn((title?:string,minPrice?:string,maxPrice?:string)=>{
                            if(title)return Promise.resolve(products.filter(p=>p.title === title));
                            if(minPrice && maxPrice)return Promise.resolve(products.filter(p=> p.price>=Number(minPrice) && p.price <= Number(maxPrice)));
                            return Promise.resolve(products);
                        }),
                        getOneBy: jest.fn((id:Number)=>{
                            const product = products.find(p=>p.id === id);
                            if(!product) throw new NotFoundException("product not found");
                            return Promise.resolve(product);
                        }),
                        updateOneBy: jest.fn((productId:number,dto:UpdateProductDTO)=>Promise.resolve({...dto,id:productId})),
                        delete: jest.fn((productId)=> true)
                    }
                }
            ]
        }).compile();

        productsContoller=module.get<ProductsController>(ProductsController);
        productsService=module.get<ProductsService>(ProductsService);
    })

    
    it("Should productsContoller be defined",()=>{
        expect(productsContoller).toBeDefined();
    })
    it("Should productsService be defined",()=>{
        expect(productsService).toBeDefined();
    })

    //Create new Product
    describe("createNewProduct()",()=>{
        it("Should call 'createProduct' in producsService",async()=>{
            await productsContoller.createNewProduct(currentUser,createProductDto);
            expect(productsService.createProduct).toHaveBeenCalled();
            expect(productsService.createProduct).toHaveBeenCalledTimes(1);
            expect(productsService.createProduct).toHaveBeenCalledWith(currentUser.id,createProductDto);

        })

        it("Should return new product with the givin data",async()=>{
            const result =await productsContoller.createNewProduct(currentUser,createProductDto,);
            expect(result).toMatchObject(createProductDto);
            expect(result.id).toBe(1);


        })
    })

    //Get all products
    describe("getAllProducts()",()=>{
        it("Should call 'getAll' method in productsService",async ()=>{
            await productsContoller.getAllProducts();
            expect(productsService.getAll).toHaveBeenCalled();
            expect(productsService.getAll).toHaveBeenCalledTimes(1);
        })
        it("Should return all products if no argument passed",async ()=>{
            const result = await productsContoller.getAllProducts();
            expect(result).toBe(products);
            expect(result).toHaveLength(4);
        })
        it("Should return products based on title",async ()=>{
            const result = await productsContoller.getAllProducts("book");
            expect(result[0]).toMatchObject({title:"book"});
            expect(result).toHaveLength(1);
        })
        it("Should return products based on minPrice & maxPrice",async ()=>{
            const result = await productsContoller.getAllProducts(undefined,"20","40");
            expect(result).toHaveLength(3);
        })
    })

    //Get single product by id
    describe("getSingleProduct()",()=>{
        it("Should call 'getOnyBy' method in prodcutsService",async()=>{
            await productsContoller.getSingleProduct(1);
            expect(productsService.getOneBy).toHaveBeenCalled();
            expect(productsService.getOneBy).toHaveBeenCalledTimes(1);
            expect(productsService.getOneBy).toHaveBeenCalledWith(1);
        })
        it("Should return single product with the givin id",async()=>{
            const result = await productsContoller.getSingleProduct(2);
            expect(result.id).toBe(2)
        })
        it("Should throw not found exception if product is not found",async()=>{
            expect.assertions(1);
            try {
                await productsContoller.getSingleProduct(20);
            } catch (error) {
                expect(error).toMatchObject({message:"product not found"});
            }
        })
    })

    //Update product 
    describe("updateSingleProduct()",()=>{
        const title = "updated title"
        it("Shoudl call 'updateOneBy' method in porductsService",async()=>{
            await productsContoller.updateSingleProduct(1,{title});
            expect(productsService.updateOneBy).toHaveBeenCalled();
            expect(productsService.updateOneBy).toHaveBeenCalledTimes(1);
            expect(productsService.updateOneBy).toHaveBeenCalledWith(1,{title});
        })
        it("Shoudl return the updated product",async()=>{
            const result = await productsContoller.updateSingleProduct(2,{title});
            expect(result.title).toBe(title);
            expect(result.id).toBe(2);
        })
        
    })

    //Delete product 
    describe("deleteSingleProduct()",()=>{
        it("Should call 'delete' in productsService",async()=>{
            await productsContoller.deleteSingleProduct(1);
            expect(productsService.delete).toHaveBeenCalled();
            expect(productsService.delete).toHaveBeenCalledTimes(1);
            expect(productsService.delete).toHaveBeenCalledWith(1);
        })
    })
})