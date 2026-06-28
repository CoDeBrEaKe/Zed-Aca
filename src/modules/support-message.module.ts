import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SupportMessageController } from 'src/controllers/support-message.controller';
import {
  SupportConversation,
  SupportConversationSchema,
} from 'src/schemas/support-conversation.schema';
import {
  SupportMessage,
  SupportMessageSchema,
} from 'src/schemas/support-message.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { SupportMessageService } from 'src/services/support-message.service';
import { TokenModule } from 'src/token/token.module';
import { NotificationModule } from './notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SupportMessage.name, schema: SupportMessageSchema },
      { name: SupportConversation.name, schema: SupportConversationSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
    NotificationModule,
  ],
  controllers: [SupportMessageController],
  providers: [SupportMessageService],
})
export class SupportMessageModule {}
