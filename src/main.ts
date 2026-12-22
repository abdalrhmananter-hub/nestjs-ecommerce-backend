import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true
  }))

  //Apply middlewares 
  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );


  //Cors Policy
  app.enableCors({
    origin: "http://localhost:5000"
  })


  //Swagger
  const swagger = new DocumentBuilder()
    .setTitle("Nestjs Ecommerce App - App API")
    .setDescription("The API Description")
    .addServer('https://nestjs-ecommerce-backend-kappa.vercel.app', 'Production')
    .addServer('http://localhost:3000', 'Local Development')
    .setTermsOfService("http://localhost:3000/terms-of-service")
    .setLicense("MIT", "https://google.com")
    .setVersion("1.0")
    .addSecurity('bearer', { type: "http", scheme: 'bearer' })
    .addBearerAuth()
    .build();

  const documentation = SwaggerModule.createDocument(app, swagger);

  //http://localhost:3000/swagger
  SwaggerModule.setup('swagger', app, documentation, {
    customCssUrl:
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.js',
    ],
  });

  //Runing the App
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
