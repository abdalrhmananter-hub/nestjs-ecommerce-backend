import { BadRequestException, Module } from "@nestjs/common";
import { UploadsController } from "./uploads.controller";
import { MulterModule } from "@nestjs/platform-express";
import { diskStorage } from "multer";

@Module({
    controllers:[UploadsController],
    imports:[MulterModule.register(
        {
        storage: diskStorage({
            destination:process.env.VERCEL ? '/tmp/images' : './images',
            filename:(req,file,cb)=>{
                const prefix = `${Date.now()}-${Math.round(Math.random()*100000)}`;
                const filename= `${prefix}-${file.originalname}`
                cb(null,filename)
            }
        }),
        fileFilter: (req,file,cb)=>{
            if(file.mimetype.startsWith('image')){
                cb(null,true)
            }else{
                cb(new BadRequestException('Unsupported file formate'),false)
            }
        },
        limits:{fileSize:(1024*1024)*10}//1024*1024 = 1 megabyte so the total is 2megbtyes
    }
    )]
})
export class UploadsModule{}