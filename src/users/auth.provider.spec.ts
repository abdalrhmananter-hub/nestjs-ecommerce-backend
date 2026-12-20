import { Test ,TestingModule } from "@nestjs/testing";
import { AuthProvider } from "./auth.provider";
import { getRepositoryToken } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { MailService } from "../mail/mail.service";
import { ConfigService } from "@nestjs/config";
import { RegisterDto } from "./dtos/register.dto";




describe("AuthProvider",()=>{
    let authProvider:AuthProvider;
    let usersRepository:Repository<User>;
    let mailService:MailService;
    let configService:ConfigService;


    const REPOSITORY_TOKEN = getRepositoryToken(User)

    const registerDto:RegisterDto = {
        email:"admin@email.com",
        username:'admin',
        password:"123456"
    }
    

    beforeEach(async ()=>{
        const module:TestingModule = await Test.createTestingModule({
            providers:[
                AuthProvider,
                {provide:JwtService,useValue:{}},
                {provide:MailService,useValue:{
                    sendVerifyEmailTemplate: jest.fn()
                }},
                {provide:ConfigService,useValue:{
                    get: jest.fn()
                }},
                {provide:REPOSITORY_TOKEN,useValue:{
                    findOne: jest.fn(),
                    create: jest.fn((dto:RegisterDto)=> Promise.resolve(dto)),
                    save: jest.fn((user:User)=>Promise.resolve(user)),
                }},
            ]
        }).compile();

        authProvider = module.get<AuthProvider>(AuthProvider);
        usersRepository=module.get<Repository<User>>(REPOSITORY_TOKEN)
        mailService = module.get<MailService>(MailService);
        configService = module.get<ConfigService>(ConfigService)
    })

    it("Should authProvider to be defined",async()=>{
        expect(authProvider).toBeDefined()
    })
    it("Should userRepository to be defined",async()=>{
        expect(usersRepository).toBeDefined()
    })

    describe("register()",()=>{
        it("Should call 'findOne' method in usersRepository",async()=>{
            await authProvider.register(registerDto);
            expect(usersRepository.findOne).toHaveBeenCalled();
            expect(usersRepository.findOne).toHaveBeenCalledTimes(1);
            
        })

        it("Should call 'create' method in usersRepository",async()=>{
            await authProvider.register(registerDto);
            expect(usersRepository.create).toHaveBeenCalled();
            expect(usersRepository.create).toHaveBeenCalledTimes(1);
            
        })

        it("Should call 'save' method in usersRepository",async()=>{
            await authProvider.register(registerDto);
            expect(usersRepository.save).toHaveBeenCalled();
            expect(usersRepository.save).toHaveBeenCalledTimes(1);
            
        })

        it("Should call 'sendVerifyEmailTemplate' method in mail service",async()=>{
            await authProvider.register(registerDto);
            expect(mailService.sendVerifyEmailTemplate).toHaveBeenCalled();
            expect(mailService.sendVerifyEmailTemplate).toHaveBeenCalledTimes(1);
            
        })

        it("Should call 'get' method in configService",async()=>{
            await authProvider.register(registerDto);
            expect(configService.get).toHaveBeenCalled();
            expect(configService.get).toHaveBeenCalledTimes(1);
            
        })
    })
})