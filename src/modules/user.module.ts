import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserController } from 'src/controllers/user.controller';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserService } from 'src/services/user.service';
import { TokenModule } from 'src/token/token.module';
import { NotificationModule } from './notification.module';
import { UserCleanupModule } from './user-clean-up.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    TokenModule,
    NotificationModule,
    UserCleanupModule,
  ],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
