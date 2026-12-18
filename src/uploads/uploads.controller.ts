import { BadRequestException, Controller, Get, Param, Post, Res, UploadedFile, UseInterceptors,UploadedFiles } from "@nestjs/common";
import { FileInterceptor,FilesInterceptor } from "@nestjs/platform-express";
import type { Express, Response } from "express"
import { ApiConsumes, ApiBody } from "@nestjs/swagger";
import { FilesUploadDto } from "./dtos/files-upload.dto";

@Controller("api/uploads")
export class UploadsController {
    //POST:~/api/uploads
    @Post()
    @UseInterceptors(FileInterceptor('file'))
    public uploadFile(@UploadedFile() file: Express.Multer.File) {
        if (!file)
            throw new BadRequestException("no file provided");
        console.log("File uploaded", { file });
        return { message: "File uploaded successfully" };

    }

    //POST:~/api/uploads/multiple-files
    @Post("multiple-files")
    @UseInterceptors(FilesInterceptor('files'))
    @ApiConsumes("multipart/form-data")
    @ApiBody({type:FilesUploadDto, description:"uploading multiplle images"})
    public uploadMultipleFiles(@UploadedFiles() files:Array<Express.Multer.File>) {
        if (!files || files.length === 0)
            throw new BadRequestException("no file provided");
        console.log("File uploaded", { files });
        return { message: "File uploaded successfully" };

    }

    //GET:~/api/uploads/:image
    @Get(":image")
    public showUploadedImage(@Param("image") image: string, @Res() res: Response) {
        return res.sendFile(image, { root: 'images' })
    }
}