import { ClassSerializerInterceptor, MiddlewareConsumer, Module, NestModule,RequestMethod } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './products/product.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './users/user.entity';
import { Review } from './reviews/review.entity';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { UploadsModule } from './uploads/uploads.module';
import { MailModule } from './mail/mail.module';
import { LoggerMiddlware } from './utils/middlewares/logger.middleware';
import {ThrottlerModule,ThrottlerGuard} from '@nestjs/throttler';
import { dataSourceOptions } from '../db/data-source';
import { AppContoller } from './app.contoller';

@Module({
  controllers:[AppContoller],
  imports: [ProductsModule,
    ReviewsModule,
    UploadsModule,
    UsersModule,
    MailModule,
    TypeOrmModule.forRoot(dataSourceOptions),

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV !=='production' ? `.env.${process.env.NODE_ENV}`:".env"
    }),
    ThrottlerModule.forRoot([
      {
        ttl:10000, //10 seconds
        limit: 3 // 3 requests every 10 seconds for a client
      }
    ])
  
  ],
    providers:[
      {
        provide:APP_INTERCEPTOR,
        useClass: ClassSerializerInterceptor
      },
      {
        provide:APP_GUARD,
        useClass:ThrottlerGuard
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



/* LOCAL DATABASE */
// {
//       inject: [ConfigService],
//       useFactory: (config: ConfigService) => {
//         return {
//           type: 'postgres',
//           database: config.get<string>('DB_DATABASE'),
//           username: config.get<string>('DB_USERNAME'),
//           password: config.get<string>('DB_PASSWORD'),
//           port: config.get<number>('DB_PORT'),
//           host: 'localhost',
//           synchronize: process.env.NODE_ENV != "production", //true, in dev only we will need to use .env 
//           entities: [Product,User,Review]
//         }

//       }

//     }