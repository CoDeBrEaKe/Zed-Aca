import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SupportConversationController } from 'src/controllers/support-conversation.controller';
import {
  SupportConversation,
  SupportConversationSchema,
} from 'src/schemas/support-conversation.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { SupportConversationService } from 'src/services/support-conversation.service';
import { TokenModule } from 'src/token/token.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SupportConversation.name, schema: SupportConversationSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
  ],
  controllers: [SupportConversationController],
  providers: [SupportConversationService],
})
export class SupportConversationModule {}
