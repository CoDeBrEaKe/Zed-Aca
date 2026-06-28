import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserProfileController } from 'src/controllers/user-profile.controller';
import {
  UserProfile,
  UserProfileSchema,
} from 'src/schemas/user-profile.schema';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserProfileService } from 'src/services/user-profile.service';
import { TokenModule } from 'src/token/token.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserProfile.name, schema: UserProfileSchema },
      { name: User.name, schema: UserSchema },
      { name: UserStats.name, schema: UserStatsSchema },
    ]),
    TokenModule,
  ],
  controllers: [UserProfileController],
  providers: [UserProfileService],
})
export class UserProfileModule {}
