import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";
import { CURRENT_USER_KEY } from "../../utils/constants";

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(
        private readonly jwtService: JwtService,
        private readonly config: ConfigService) {


    }
    async canActivate(context: ExecutionContext) {
        const request: Request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(" ") ?? [];
        if (token && type === "Bearer") {
            try {
                const payload = await this.jwtService.verifyAsync(
                    token,
                    {
                        secret: this.config.get<string>("JWT_SECRET")
                    }
                );

                (request as any)[CURRENT_USER_KEY] = payload;
            } catch {
                throw new UnauthorizedException("Access denied, invalid token")
            }


        } else {
            throw new UnauthorizedException("Access denied, No token provided");
        }

        return true;
    }
}