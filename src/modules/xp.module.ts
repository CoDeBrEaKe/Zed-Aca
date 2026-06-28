import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { XPController } from 'src/controllers/xp.controller';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';
import { XP, XPSchema } from 'src/schemas/xp.schema';
import { XPService } from 'src/services/xp.service';
import { TokenModule } from 'src/token/token.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: XP.name, schema: XPSchema },
      { name: UserStats.name, schema: UserStatsSchema },
    ]),
    TokenModule,
  ],
  controllers: [XPController],
  providers: [XPService],
  exports: [XPService],
})
export class XPModule {}
