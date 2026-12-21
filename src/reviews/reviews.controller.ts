import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards,Query, Put, Delete } from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { UserType } from "../utils/enums";
import { Roles } from "../users/decorators/user-role.decorator";
import { AuthRolesGuard } from "../users/guards/auth-roles.guard";
import { CurrentUser } from "../users/decorators/current-user.decorator";
import type { JWTPayloadType } from "../utils/types";
import { CreateReviewDto } from "./dtos/create-review.dto";
import { UpdateReviewDto } from "./dtos/update-review.dto";

@Controller("/api/reviews")
export class ReviewsController {

    constructor(private readonly reviewsService: ReviewsService) { }

    //GET: ~/api/reviews
    // @Get()
    // public getAllReviews(
    //     @Query('productId', new ParseIntPipe({ optional: true })) productId?: number,
    //     @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
    //     @Query('minRating', new ParseIntPipe({ optional: true })) minRating?: number,
    //     @Query('maxRating', new ParseIntPipe({ optional: true })) maxRating?: number,
    // ) {
    //     return this.reviewsService.getAll(productId, userId, minRating, maxRating);
    // }

    //GET:~/api/reviews
    @Get()
    @Roles(UserType.ADMIN,UserType.NORMAL_USER)
    @UseGuards(AuthRolesGuard)
    public getAllReviews(
        @Query('pageNumber',ParseIntPipe) pageNumber:number,//note if you add parseIntPipe the query will be mandatory else it will thrown an error
        @Query('reviewPerPage',ParseIntPipe) reviewPerPage:number
    ) {
        return this.reviewsService.getAll(pageNumber,reviewPerPage);
    }

    //POST: ~/api/reviews/:productId
    @Post(":productId")
    @Roles(UserType.ADMIN, UserType.NORMAL_USER)
    @UseGuards(AuthRolesGuard)
    public createNewReview(
        @CurrentUser() payload: JWTPayloadType,
        @Param('productId', ParseIntPipe) productId: number,
        @Body() dto: CreateReviewDto) {
        return this.reviewsService.createReview(payload.id, productId, dto)
    }

    //Put:~/api/reviews/:id
    @Put(":reviewId")
    @Roles(UserType.ADMIN,UserType.NORMAL_USER)
    @UseGuards(AuthRolesGuard)
    public updateReview(
        @CurrentUser() payload:JWTPayloadType,
        @Param("reviewId",ParseIntPipe) reviewId:number,
        @Body() dto:UpdateReviewDto
    ){
        return this.reviewsService.updateReview(payload.id,reviewId,dto);
    }

    //Delete:~/api/reviews/:id
    @Delete(':id')
    @Roles(UserType.NORMAL_USER,UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    public deleteReview(
        @CurrentUser() payload:JWTPayloadType,
        @Param('id',ParseIntPipe) id:number
    ){
        return this.reviewsService.DeleteReview(payload,id)
    }
}