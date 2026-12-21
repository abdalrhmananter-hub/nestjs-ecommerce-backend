import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Review } from "./review.entity";
import { Between, Repository } from "typeorm";
import { UsersService } from "../users/users.service";
import { ProductsService } from "../products/products.service";
import { CreateReviewDto } from "./dtos/create-review.dto";
import { UpdateReviewDto } from "./dtos/update-review.dto";
import { JWTPayloadType } from "../utils/types";
import { UserType } from "../utils/enums";
import { skip } from "node:test";
import { take } from "rxjs";

@Injectable()
export class ReviewsService{

       constructor(
        @InjectRepository(Review) private readonly reviewRepository:Repository<Review>,
        private readonly usersService:UsersService,
        private readonly productsService:ProductsService
       ){}

       /**
        * Create new Review
        * @param userId The id of the logged in user that created this review
        * @param productId  The id of the product 
        * @param dto the data of the review
        * @returns saved review from the data base
        */
       public async createReview(userId:number,productId:number,dto:CreateReviewDto){
        const user = await this.usersService.getCurrentUser(userId);
        const product = await this.productsService.getOneBy(productId);

        const review = this.reviewRepository.create({...dto , user , product})
        const result= await this.reviewRepository.save(review);
        return {
            id:result.id,
            comment:result.comment,
            createdAt:result.createdAt,
            userId:user.id,
            productId:product.id,
            rating :result.rating
            
        }

       }

       
       /**
        * Get all reviews 
        * @param productId 
        * @param userId 
        * @param minRating 
        * @param maxRating 
        * @returns collection of reviews 
        */
    //    public async getAll(productId?:number,userId?:number,minRating?:number,maxRating?:number){
    //     const filters = {
    //         ...(productId? {product:{id:productId}}:{}),
    //         ...(userId?{user:{id:userId}}:{}),
    //         ...(minRating&&maxRating? {rating:Between(minRating,maxRating)}:{})
    //     }

    //     return this.reviewRepository.find({
    //         where:filters,
    //         order:{createdAt:"DESC"}

    //     });
    //    }

       /**
        * Get All reviews
        * @param pageNumber number of page
        * @param reviewPerPag number of reviews in single page
        * @returns collection of reviews
        */
        public getAll(pageNumber:number=1 , reviewPerPag:number = 5){

            return this.reviewRepository.find({
                skip:reviewPerPag * (pageNumber-1),
                take:reviewPerPag,
                order:{createdAt:'DESC'}
            })
        }

        
       /**
        * Update review by its ID
        * @param userId the logged in user who wants to edite the review
        * @param reviewId the review ID which will be edited 
        * @param dto The data for updating the review
        * @returns The updated review form the database
        */
       public async updateReview(userId:number,reviewId:number,dto:UpdateReviewDto){
        const review = await this.getReviewBy(reviewId);
        if(review.user.id !== userId) 
            throw new ForbiddenException("Access denied, You are not allowed");
            review.rating = dto.rating ?? review.rating;
            review.comment= dto.comment ?? review.comment;

            return this.reviewRepository.save(review);
       }

       /**
        * Delete review by Id
        * @param payload The logged in user information
        * @param reviewId Id of the review
        * @returns sucess message
        */
       public async DeleteReview(payload:JWTPayloadType, reviewId:number){
        const review  = await this.getReviewBy(reviewId);
        if(review.user.id === payload.id || payload.userType === UserType.ADMIN){
            await this.reviewRepository.remove(review);
            return {message:"Review has been deleted successfully"}
        }
        throw new ForbiddenException("Access denied, You are not allowed")
       }


       /**
        * Get a review by its ID
        * @param reviewId The id of the review
        * @returns The review from the database
        */
       private async getReviewBy(reviewId:number){
        const review = await this.reviewRepository.findOne({where:{id:reviewId}});
        if(!review) throw new BadRequestException("Review is not found!");
        return review;
       }
}