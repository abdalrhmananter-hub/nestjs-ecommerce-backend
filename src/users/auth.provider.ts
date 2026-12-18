import { BadRequestException, Injectable, RequestTimeoutException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { Repository } from "typeorm";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dtos/register.dto";
import { AccessTokenType, JWTPayloadType } from "../utils/types";
import { LoginDto } from "./dtos/login.dto";
import * as bcrypt from 'bcryptjs';
import { MailService } from "../mail/mail.service";
import { randomBytes } from "node:crypto"
import { ConfigService } from "@nestjs/config";
import { ResetPasswordDto } from "./dtos/reset-password.dto";

@Injectable()
export class AuthProvider {

    constructor(
        @InjectRepository(User) private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly mailService: MailService,
        private readonly config:ConfigService
    ) { }

    /**
         * Create new user
         * @param registerDto data for creating new user
         * @returns JWT (access token)
         */
    public async register(registerDto: RegisterDto) {

        const { email, username, password, userType } = registerDto;

        const userFromDb = await this.userRepository.findOne({ where: { email } });
        const usernameFromDb = await this.userRepository.findOne({ where: { username } });
        if (userFromDb) throw new BadRequestException('Email already used !');


        const hashPassword = await this.hashPassword(password);

        let newUser = this.userRepository.create({
            email,
            username,
            userType,
            password: hashPassword,
            verificationToken:randomBytes(32).toString('hex')

        });
        newUser = await this.userRepository.save(newUser);
        const link = this.generateLink(newUser.id,newUser.verificationToken);
        await this.mailService.sendVerifyEmailTemplate(email,link);

        return { message:'Verification token has been sent to your email, please verify your email address' };
    }

    /**
     * Log in user
     * @param loginDto data for log into user account 
     * @returns JWT (Acces token)
     */
    public async login(loginDto: LoginDto) {
        const { email, password } = loginDto;
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) throw new BadRequestException("Wrong email or password");
        const isPasswordMatched = await bcrypt.compare(password, user.password);
        if (!isPasswordMatched) throw new BadRequestException("Wrong email or password");

        if(!user.isAccountVerified){
            let verificationToken = user.verificationToken;
            if(!verificationToken){
                user.verificationToken = randomBytes(32).toString('hex');
                const result = await this.userRepository.save(user);
                verificationToken = result.verificationToken;
            }
            const link = this.generateLink(user.id,verificationToken);
            await this.mailService.sendVerifyEmailTemplate(email,link)
            return {message:'Verification token has been sent to your email, please verify your email address'}
        }

        const payload: JWTPayloadType = { id: user.id, userType: user.userType };
        const accessToken = await this.generateJWT(payload);

        return { accessToken };

    }

    /**
     * Send reset password link to the email of the user
     */
    public async sendResetPasswordLink(email:string){
        const user = await this.userRepository.findOne({where:{email}});
        if(!user) throw new BadRequestException("user with given email doesn't exists");

        user.resetPasswordToken = randomBytes(32).toString('hex');
        const result = await this.userRepository.save(user);

        const resetPasswordlink = `${this.config.get<string>("CLIENT_DOMIAN")}/reset-password/${user.id}/${result.resetPasswordToken}`;
        await this.mailService.sendResetPasswordTemplate(email,resetPasswordlink);

        return {message:"Password reset link sent to your email, please check your inbox"}
    }


    /**
     * Get reset password link: perform validation or check on the link
     */
    public async getResetPasswordLink(userId:number,resetPasswordToken:string){
        const user = await this.userRepository.findOne({where:{id:userId}});
        if(!user) throw new BadRequestException("Invalid link - can't find the user");

        if(user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
            throw new BadRequestException("Invalid link - there is no token or the token");

        return {message:"Valid link"}
    }

    /**
     * Reset Password: change the password and set the resetPasswordToken to null again in the database
     */
    public async resetPassword(dto:ResetPasswordDto){
        const {userId , newPassword, resetPasswordToken} = dto;

         const user = await this.userRepository.findOne({where:{id:userId}});
        if(!user) throw new BadRequestException("Invalid link");

        if(user.resetPasswordToken === null || user.resetPasswordToken !== resetPasswordToken)
            throw new BadRequestException("Invalid link");

        const hashedPassword = await this.hashPassword(newPassword);
        user.password = hashedPassword;
        user.resetPasswordToken = null;
        await this.userRepository.save(user);

        return {message:'Password reset successfully, please login'}
    }

    /**
         * Hashing the password
         * @param password plain text password
         * @returns hashed password
         */
    public async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    /**
        * Generate json web Token
        * @param payload  JWT payload
        * @returns token
        */
    private generateJWT(payload: JWTPayloadType): Promise<string> {
        return this.jwtService.signAsync(payload);
    }

    /**
     * Generate Email verification link
     */
    private generateLink(userId:number , verificationToken:string | null){
        return `${this.config.get<string>("DOMAIN")}/api/users/verify-email/${userId}/${verificationToken}`
    }

}