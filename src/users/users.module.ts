import { Module } from "@nestjs/common";
import { UsersController } from "./users.contoller";
import { UsersService } from "./users.service";

@Module({
    controllers:[UsersController],
    providers:[UsersService]
})
export class UsersModule {}