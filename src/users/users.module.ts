import { forwardRef, Module } from "@nestjs/common";
import { UsersController } from "./users.contoller";
import { UsersService } from "./users.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";

@Module({
    controllers: [UsersController],
    providers: [UsersService],
    imports: [TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
        global: true,
        inject:[ConfigService],
        useFactory:(config:ConfigService)=>{
            return{
                secret:config.get<string>("JWT_SECRET"),
                signOptions:{expiresIn:config.get<any>("JWT_EXPIRES_IN")}
            }
        }
    })
    ]
})
export class UsersModule { }