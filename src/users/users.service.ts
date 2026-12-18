import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { RegisterDto } from "./dtos/register.dto";
import * as bcrypt from 'bcryptjs';
import { LoginDto } from "./dtos/login.dto";
import type { AccessTokenType, JWTPayloadType } from "../utils/types";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { UserType } from "../utils/enums";
import { AuthProvider } from "./auth.provider";
import { join } from "path";
import { unlinkSync } from "fs";
import { ResetPasswordDto } from "./dtos/reset-password.dto";

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User) private readonly userRepository: Repository<User>,
        private readonly authProvider:AuthProvider

    ) { }


    /**
     * Create new user
     * @param registerDto data for creating new user
     * @returns JWT (access token)
     */
    public async register(registerDto: RegisterDto) {
        return this.authProvider.register(registerDto);
    }

    /**
     * Log in user
     * @param loginDto data for log into user account 
     * @returns JWT (Acces token)
     */
    public async login(loginDto: LoginDto) {
        return this.authProvider.login(loginDto);
    }

    /**
     * Get current user by Id
     * @param id Id of the logged user 
     * @returns user from the database
     */
    public async getCurrentUser(id: number): Promise<User> {
        const user = await this.userRepository.findOne({ where: { id } })
        if (!user) throw new BadRequestException('User not found');
        return user;
    }

    /**
     * Get all users from the database 
     * @returns collection of users
     */
    public getAll(): Promise<User[]> {
        return this.userRepository.find()
    }


    /**
     * Update the user password or user name 
     * @param id The id of the logged in user
     * @param updateUserDto the data for updateing the user
     * @returns updated user from the database
     */
    public async Update(id: number, updateUserDto: UpdateUserDto) {
        const { username, password } = updateUserDto;
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) throw new BadRequestException("User not found");

        user.username = username ?? user.username;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await this.authProvider.hashPassword(password)
        }

        return this.userRepository.save(user);
    }

    /**
     * Delete user 
     * @param id id of the user 
     * @param payload JWTPayload
     * @returns success message
     */
    public async delete(id:number,payload:JWTPayloadType){
        const user = await this.getCurrentUser(id);
        if(user.id === payload?.id || payload.userType === UserType.ADMIN )
        {
            await this.userRepository.remove(user);
            return {message:"User has been deleted successfully"};
        }
        throw new ForbiddenException("Access denied, You are not allowed")
    }

    /**
     * Set profile image
     * @param userId Id of the current logged user
     * @param newProfileImage profile image name which is saved in the uploads file
     * @returns The user from database 
     */
    public async setProfileImage(userId:number ,newProfileImage:string){
        const user = await this.getCurrentUser(userId);
        if(user.profileImage === null){
            user.profileImage = newProfileImage;
        }else{
            await this.removeProfileImage(userId)
            user.profileImage = newProfileImage
        }
        
        return this.userRepository.save(user);
    }
    /**
     * Remove profile pricture by: 1-delete the image from users folder 2-set user.profileImage with ""
     * @param userId the logged in user
     * @returns the update user from the database 
     */
    public async removeProfileImage(userId:number){
        const user = await this.getCurrentUser(userId);
        if(user.profileImage === null) 
            throw new BadRequestException("There is no profile image!");
        const imagePath = join(process.cwd(),`./images/users/${user.profileImage}`)
        unlinkSync(imagePath);
        user.profileImage = null;
        return this.userRepository.save(user);
    }


    /**
     * Verify email
     * @param userId Id of the user from the link
     * @param verificationToken Verificaiton token from the link
     * @returns success message
     */
    public async verifyEmail(userId:number , verificationToken:string){
        const user = await this.getCurrentUser(userId);
        if(user.verificationToken === null) 
            throw new NotFoundException("There is not verification token!");
        if(user.verificationToken !== verificationToken)
            throw new BadRequestException("Invalid Link");
        user.isAccountVerified = true;
        user.verificationToken = null;

        await this.userRepository.save(user);
        return{message:"Your email has been verified please login to your account."};
    }

    /**
     * sending reset password template
     * @param email email of the user
     * @returns a success message
     */
    public sendResetPassword(email:string){
        return this.authProvider.sendResetPasswordLink(email);
    }

    /**
     * Validate the reset password link
     * @param userId user's id from the link
     * @param resetPasswordToken reset password token from the link
     * @returns a success message
     */
    public getResetPassword(userId:number,resetPasswordToken:string){
        return this.authProvider.getResetPasswordLink(userId,resetPasswordToken);
    }

    /**
     * Reset the password
     * @param dto date for reseting the password
     * @returns a success message
     */
    public resetPassword(dto:ResetPasswordDto){
        return this.authProvider.resetPassword(dto);
    }
}
