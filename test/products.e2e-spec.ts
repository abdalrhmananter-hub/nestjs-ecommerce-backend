import { Test, TestingModule } from "@nestjs/testing";
import { DataSource } from "typeorm";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { Product } from "../src/products/product.entity";
import { CreateProductDto } from "../src/products/dtos/create-product.dto";
import { User } from "../src/users/user.entity";
import { UserType } from "../src/utils/enums";
import * as bcrypt from 'bcryptjs';
import { APP_PIPE } from "@nestjs/core";
import { response } from "express";


describe("Products Controller (e2e)", () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let productToSave: CreateProductDto[];
    let accessToken: string;
    let dto: CreateProductDto;

    beforeEach(async () => {

        dto = { title: "book", description: "About this book", price: 10 }

        productToSave = [
            { title: "book", description: "about this book", price: 10 },
            { title: "book2", description: "about this book2", price: 20 },
            { title: "laptop", description: "about this laptop", price: 400 },
            { title: "carpet", description: "about this carpet", price: 70 },
            { title: "chair", description: "about this chair", price: 21 },
        ]
        const module: TestingModule = await Test.createTestingModule({
            imports: [AppModule],//imported App module instead of product module so I don't need to import all the dependancies of the the product module.Note in the test the appModule will be the entry point instead of main.ts
            providers: [
                {
                    provide: APP_PIPE,
                    useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })
                }
            ]


        }).compile()
        app = module.createNestApplication();
        await app.init();
        dataSource = app.get(DataSource);

        //saving a new user (admin) to the database
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash("123456", salt);
        await dataSource.createQueryBuilder().insert().into(User).values([
            { username: "admin", email: "admin@email.com", userType: UserType.ADMIN, password: hash, isAccountVerified: true }
        ]).execute()

        //Login to admin account and get token
        const { body } = await request(app.getHttpServer())
            .post("/api/users/auth/login")
            .send({ email: "admin@email.com", password: "123456" });
        accessToken = body.accessToken;

    });

    afterEach(async () => {
        await dataSource.createQueryBuilder().delete().from(Product).execute();
        await dataSource.createQueryBuilder().delete().from(User).execute();
        await app.close();
    });

    //Post:~/api/products
    describe('POST', () => {
        it("should create a new product and save it in the data base", async () => {

            const response = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);

            expect(response.status).toBe(201);
            expect(response.body.id).toBeDefined();
            expect(response.body).toMatchObject(dto);
        })
        it("should return 400 status code if title is less than 2 charachters", async () => {
            dto.title = "b";
            const response = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);

            expect(response.status).toBe(400);
            ;
        })

        it("should return 400 status code if price was less than zero", async () => {
            dto.price = -1;
            const response = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);

            expect(response.status).toBe(400);
            ;
        })

        it("should return 401 status code if Bearet token was not provided", async () => {
            dto.price = -1;
            const response = await request(app.getHttpServer())
                .post("/api/products")
                .send(dto);

            expect(response.status).toBe(401);
            ;
        })
    });

    //GET:~/api/products
    describe('GET', () => {
        beforeEach(async () => {
            await dataSource.createQueryBuilder().insert().into(Product).values(productToSave).execute();
        });

        it("should return all the products from the data base", async () => {
            const response = await request(app.getHttpServer()).get("/api/products");
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(productToSave.length);
        })

        it("should return products based on title from the data base", async () => {
            const title = "book";
            const response = await request(app.getHttpServer()).get(`/api/products?title=${title}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
        })

        it("should return products based on minPrice and maxPrice from the data base", async () => {
            const minPrice = "10";
            const maxPrice = "70";
            const expectedLength = productToSave.filter((p) => p.price >= Number(minPrice) && p.price <= Number(maxPrice),).length;
            const response = await request(app.getHttpServer()).get(`/api/products?minPrice=${minPrice}&maxPrice=${maxPrice}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(expectedLength);
        })
    });

    //GET: ~/api/products/:id
    describe("GET /:id", () => {
        it("should return product with a given id", async () => {
            const { body } = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);
            const response = await request(app.getHttpServer()).get(`/api/products/${body.id}`);

            expect(response.status).toBe(200);
            expect(response.body.id).toBe(body.id);
            expect(response.body).toMatchObject(dto);
        })

        it("should return 404 status code if the product was not found", async () => {
            const response = await request(app.getHttpServer()).get(`/api/products/1`);
            expect(response.status).toBe(404);
        })

        it("should return 400 status code if invalid id passed", async () => {
            const response = await request(app.getHttpServer()).get(`/api/products/abc`);
            expect(response.status).toBe(400);
        })
    })

    //PUT: ~/api/products/:id
    describe("PUT /:id", () => {
        it("should update the product", async () => {
            const { body } = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);
            
            const response = await request(app.getHttpServer())
            .put(`/api/products/${body.id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({title:"updated"});

            expect(response.status).toBe(200);
            expect(response.body.title).toBe("updated");
        })

        it("should return 400 status code if title was less than 2 characters", async () => {
            const { body } = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);
            
            const response = await request(app.getHttpServer())
            .put(`/api/products/${body.id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({title:"u"});

            expect(response.status).toBe(400);
        })

        it("should return 404 status code if the product was not found", async () => {
            
            const response = await request(app.getHttpServer())
            .put(`/api/products/1`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({title:"updated"});

            expect(response.status).toBe(404);
            expect(response.body).toMatchObject({message:"product not found"});
        })

        it("should return 400 status code if invalid id passed", async () => {
            
            const response = await request(app.getHttpServer())
            .put(`/api/products/abc`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({title:"updated"});

            expect(response.status).toBe(400);
        })
    });

    //DELETE: ~/api/products/:id
    describe("DELETE /:id",()=>{
        it("should delete product with the givin id",async()=>{
            const { body } = await request(app.getHttpServer())
                .post("/api/products")
                .set("Authorization", `Bearer ${accessToken}`)
                .send(dto);

            const response = await request(app.getHttpServer())
                .delete(`/api/products/${body.id}`)
                .set("Authorization", `Bearer ${accessToken}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject({message:"product is deleted successfully"})
            

        })
        it("should return 401 status code if no token provided",async()=>{

            const response = await request(app.getHttpServer())
                .delete(`/api/products/1`)
    
            expect(response.status).toBe(401);
        })

        it("should return 404 status code if product is not found",async()=>{

            const response = await request(app.getHttpServer())
                .delete(`/api/products/1`)
                .set("Authorization", `Bearer ${accessToken}`);

            expect(response.status).toBe(404);
            expect(response.body).toMatchObject({message:"product not found"})
        })

        it("should return 400 status code if invalid id passed",async()=>{

            const response = await request(app.getHttpServer())
                .delete(`/api/products/abc`)
                .set("Authorization", `Bearer ${accessToken}`);

            expect(response.status).toBe(400);
        })
    })
})