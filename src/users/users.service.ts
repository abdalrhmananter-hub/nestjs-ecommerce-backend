import { BadRequestException, Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { RegisterDto } from "./dtos/register.dto";
import * as bcrypt from 'bcryptjs';
import { LoginDto } from "./dtos/login.dto";
import { JwtService } from "@nestjs/jwt";
import { AccessTokenType, JWTPayloadType } from "../utils/types";

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User) private readonly userRepository: Repository<User>,
        private readonly jwtService:JwtService
    ) { }


    /**
     * Create new user
     * @param registerDto data for creating new user
     * @returns JWT (access token)
     */
    public async register(registerDto: RegisterDto):Promise<AccessTokenType> {

        const { email, username, password } = registerDto;

        const userFromDb = await this.userRepository.findOne({ where: { email } });
        const usernameFromDb = await this.userRepository.findOne({ where: { username } });
        if (userFromDb) throw new BadRequestException('Email already used !');

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password,salt);

        let newUser = this.userRepository.create({ email, username, password: hashPassword });
        newUser = await this.userRepository.save(newUser);
        
        const payload:JWTPayloadType = {id:newUser.id , userType:newUser.userType};

        const accessToken = await this.generateJWT(payload);

        return {accessToken};
    }

    /**
     * Log in user
     * @param loginDto data for log into user account 
     * @returns JWT (Acces token)
     */
    public async login(loginDto:LoginDto):Promise<AccessTokenType>{
        const {email , password} = loginDto;
        const user = await this.userRepository.findOne({where:{email}});
        if(!user) throw new BadRequestException("Wrong email or password");
        const isPasswordMatched = await bcrypt.compare(password,user.password);
        if(!isPasswordMatched) throw new BadRequestException("Wrong email or password");

        const payload:JWTPayloadType = {id:user.id , userType: user.userType};
        const accessToken = await this.generateJWT(payload);
        
        return{accessToken} ;

    }

    /**
     * Generate json web Token
     * @param payload  JWT payload
     * @returns token
     */
    private generateJWT(payload:JWTPayloadType) : Promise<string>{
        return this.jwtService.signAsync(payload);
    }
}
