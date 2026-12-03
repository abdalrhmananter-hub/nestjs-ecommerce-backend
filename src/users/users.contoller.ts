import { Controller,Get } from "@nestjs/common";
import { UsersService } from "./users.service";

@Controller()
export class UsersController{
    //using the regular way to practice the both typing ways.
    private usersService :UsersService;
    constructor(usersService:UsersService){
        this.usersService = usersService;
    }

    // GET: ~/api/users
    @Get("/api/users")
    public getAllUsers(){
        return this.usersService.getAll();
    }
}