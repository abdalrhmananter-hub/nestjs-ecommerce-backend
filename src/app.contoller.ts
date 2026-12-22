import { Controller, Get, Redirect } from "@nestjs/common";

@Controller()
export class AppContoller {
    @Get('/')
    @Redirect('/swagger', 302)
    public getHome() {}
}