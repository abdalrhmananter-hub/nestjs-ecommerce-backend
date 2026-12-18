import { ClassSerializerInterceptor, MiddlewareConsumer, Module, NestModule,RequestMethod } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './products/product.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './users/user.entity';
import { Review } from './reviews/review.entity';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { UploadsModule } from './uploads/uploads.module';
import { MailModule } from './mail/mail.module';
import { LoggerMiddlware } from './utils/middlewares/logger.middleware';

@Module({
  imports: [ProductsModule,
    ReviewsModule,
    UploadsModule,
    UsersModule,
    MailModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          database: config.get<string>('DB_DATABASE'),
          username: config.get<string>('DB_USERNAME'),
          password: config.get<string>('DB_PASSWORD'),
          port: config.get<number>('DB_PORT'),
          host: 'localhost',
          synchronize: process.env.NODE_ENV != "production", //true, in dev only we will need to use .env 
          entities: [Product,User,Review]
        }

      }

    }),

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV}`
    })],
    providers:[
      {
        provide:APP_INTERCEPTOR,
        useClass: ClassSerializerInterceptor
      }
    ]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddlware)
      .forRoutes({
        path:'*',
        method:RequestMethod.ALL
      })
  }
}
