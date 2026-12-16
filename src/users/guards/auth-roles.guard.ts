import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { JWTPayloadType } from "../../utils/types";
import { Reflector } from "@nestjs/core";
import { UserType } from "../../utils/enums";
import { UsersService } from "../users.service";
import { CURRENT_USER_KEY } from "../../utils/constants";


@Injectable()
export class AuthRolesGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
        private readonly reflector : Reflector,
        private readonly userService:UsersService
    ) { }

    async canActivate(context: ExecutionContext) {

        const roles:UserType[] = this.reflector.getAllAndOverride('role',
            [context.getHandler(),context.getClass()]);

            if(!roles || roles.length === 0 ) return false;
        const request: Request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(" ") ?? [];
        
        if (token && type === 'Bearer') {
            try {
                const payload:JWTPayloadType = await this.jwtService.verifyAsync(
                    token,
                    {
                        secret: this.config.get<string>('JWT_SECRET')
                    }
                )
                const user = await this.userService.getCurrentUser(payload.id);
                if(!user) return false;
                if(roles.includes(user.userType)){
                    (request as any)[CURRENT_USER_KEY] = payload;
                    return true;
                }

            } catch {
                throw new UnauthorizedException('Access denied, Invalid token')
            }


        } else {
            throw new UnauthorizedException('Access denied, No token token provided')
        }


        return false;
    }
}