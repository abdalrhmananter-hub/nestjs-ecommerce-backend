import { BadRequestException, forwardRef, Module } from "@nestjs/common";
import { UsersController } from "./users.contoller";
import { UsersService } from "./users.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { AuthProvider } from "./auth.provider";
import { MulterModule } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { MailModule } from "../mail/mail.module";
import { MailService } from "../mail/mail.service";

@Module({
    controllers: [UsersController],
    providers: [UsersService,AuthProvider],
    exports:[UsersService],
    imports: [
        MailModule
        ,TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
        global: true,
        inject:[ConfigService],
        useFactory:(config:ConfigService)=>{
            return{
                secret:config.get<string>("JWT_SECRET"),
                signOptions:{expiresIn:config.get<any>("JWT_EXPIRES_IN")}
            }
        }
    }),
    MulterModule.register(
        {
                storage: diskStorage({
                    destination:process.env.VERCEL ? '/tmp/images/users' : './images/users',
                    filename:(req,file,cb)=>{
                        const prefix = `${Date.now()}-${Math.round(Math.random()*1000000)}`;
                        const filename = `${prefix}-${file.originalname}`;
                        cb(null,filename)
                    }
                }),
                fileFilter:(req,file,cb)=>{
                    if(file.mimetype.startsWith('image')){
                        cb(null,true)
                    }else{
                        cb(new BadRequestException("Unsupported file formate"),false)
                    }
                },
                limits:{fileSize:(1024*1024)*10}
            }
    )
    ]
})
export class UsersModule { }