import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FollowController } from 'src/controllers/follow.controller';
import { Follow, FollowSchema } from 'src/schemas/follow.schema';
import { FollowService } from 'src/services/follow.service';
import { TokenModule } from 'src/token/token.module';
import { NotificationModule } from './notification.module';
import { User, UserSchema } from 'src/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Follow.name, schema: FollowSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
    NotificationModule,
  ],
  controllers: [FollowController],
  providers: [FollowService],
})
export class FollowModule {}
