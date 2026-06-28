import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from 'src/controllers/auth.controller';
import { Follow, FollowSchema } from 'src/schemas/follow.schema';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { AuthService } from 'src/services/auth.service';
import { TokenModule } from 'src/token/token.module';
import { MailModule } from './mail.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserStats.name, schema: UserStatsSchema },
      { name: Follow.name, schema: FollowSchema },
    ]),
    TokenModule,
    MailModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
