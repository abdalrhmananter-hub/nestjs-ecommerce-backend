import { Test, TestingModule } from "@nestjs/testing";
import { DataSource } from "typeorm";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { Product } from "../src/products/product.entity";
import { CreateProductDto } from "../src/products/dtos/create-product.dto";

describe("Products Controller (e2e)", () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let productToSave: CreateProductDto[];

    beforeEach(async () => {
        productToSave = [
            { title: "book", description: "about this book", price: 10 },
            { title: "book2", description: "about this book2", price: 20 },
            { title: "laptop", description: "about this laptop", price: 400 },
            { title: "carpet", description: "about this carpet", price: 70 },
            { title: "chair", description: "about this chair", price: 21 },
        ]
        const module: TestingModule = await Test.createTestingModule({
            imports: [AppModule],//imported App module instead of product module so I don't need to import all the dependancies of the the product module.Note in the test the appModule will be the entry point instead of main.ts



        }).compile()
        app = module.createNestApplication();
        await app.init();
        dataSource = app.get(DataSource);
    })

    afterEach(async () => {
        await dataSource.createQueryBuilder().delete().from(Product).execute();
        await app.close();
    })

    //GET:~/api/products
    describe('GET', () => {
        it("should return all the products from the data base", async () => {
            await dataSource.createQueryBuilder().insert().into(Product).values(productToSave).execute();

            const response = await request(app.getHttpServer()).get("/api/products");
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(productToSave.length);
        })
        it("should return products based on title from the data base", async () => {
            await dataSource.createQueryBuilder().insert().into(Product).values(productToSave).execute();
            const title = "book";
            const response = await request(app.getHttpServer()).get(`/api/products?title=${title}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
        })
        it("should return products based on minPrice and maxPrice from the data base", async () => {
            await dataSource.createQueryBuilder().insert().into(Product).values(productToSave).execute();
            const minPrice = "10";
            const maxPrice = "70";
            const expectedLength = productToSave.filter((p)=>p.price>= Number(minPrice) && p.price<=Number(maxPrice),).length;
            const response = await request(app.getHttpServer()).get(`/api/products?minPrice=${minPrice}&maxPrice=${maxPrice}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(expectedLength);
        })
    })
})