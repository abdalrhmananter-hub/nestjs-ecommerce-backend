import { Injectable } from "@nestjs/common";

@Injectable()
export class ReviewsService{

        public getAll(){
            return[
                {id:1 , rating:4, comments:"good"},
                {id:2 , rating:5, comments:"very good"},
                {id:3 , rating:3, comments:"good"},
            ]
        }
}