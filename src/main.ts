import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import {SwaggerModule,DocumentBuilder} from "@nestjs/swagger"
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist:true,
    forbidNonWhitelisted:true
  }))

  app.enableCors({
    origin:"http://localhost:5000"
  })

  const swagger = new DocumentBuilder()
  .setTitle("Nestjs Ecommerce App - App API")
  .setDescription("The API Description")
  .addServer("http://localhost:3000")
  .setTermsOfService("http://localhost:3000/terms-of-service")
  .setLicense("MIT","https://google.com")
  .setVersion("1.0")
  .addSecurity('bearer',{type:"http", scheme:'bearer'})
  .addBearerAuth()
  .build();


  const documentation = SwaggerModule.createDocument(app,swagger);
  //http://localhost:3000/swagger
  SwaggerModule.setup("swagger",app,documentation);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
