import { Injectable } from "@nestjs/common";


@Injectable()
export class UsersService{

        public getAll(){
            return[
                {id:1 , email:"ahmed@email.com"},
                {id:2, email:"mohamed@email.com"},
                {id:3, email:"hussien@email.com"}
            ]
        }
}