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


@Injectable()
export class AuthProvider {

    constructor(
        @InjectRepository(User) private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly mailService : MailService
    ) { }

    /**
         * Create new user
         * @param registerDto data for creating new user
         * @returns JWT (access token)
         */
    public async register(registerDto: RegisterDto): Promise<AccessTokenType> {

        const { email, username, password , userType } = registerDto;

        const userFromDb = await this.userRepository.findOne({ where: { email } });
        const usernameFromDb = await this.userRepository.findOne({ where: { username } });
        if (userFromDb) throw new BadRequestException('Email already used !');


        const hashPassword = await this.hashPassword(password);

        let newUser = this.userRepository.create({ email, username, userType, password: hashPassword });
        newUser = await this.userRepository.save(newUser);

        const payload: JWTPayloadType = { id: newUser.id, userType: newUser.userType };

        const accessToken = await this.generateJWT(payload);
       
        return { accessToken };
    }

    /**
     * Log in user
     * @param loginDto data for log into user account 
     * @returns JWT (Acces token)
     */
    public async login(loginDto: LoginDto): Promise<AccessTokenType> {
        const { email, password } = loginDto;
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) throw new BadRequestException("Wrong email or password");
        const isPasswordMatched = await bcrypt.compare(password, user.password);
        if (!isPasswordMatched) throw new BadRequestException("Wrong email or password");

        const payload: JWTPayloadType = { id: user.id, userType: user.userType };
        const accessToken = await this.generateJWT(payload);
        
        this.mailService.sendLogInEmail(user.email);
        return { accessToken };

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

}