import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppContoller{
    @Get('/')
    public getHome(){
        return "Your app is working";
    }
}