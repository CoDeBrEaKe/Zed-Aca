import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose/dist/mongoose.module';
import { PostController } from 'src/controllers/post.controller';
import { Follow, FollowSchema } from 'src/schemas/follow.schema';
import { PostSchema, Post } from 'src/schemas/post.schema';
import { PostService } from 'src/services/post.service';
import { TokenModule } from 'src/token/token.module';
import { NotificationModule } from './notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Follow.name, schema: FollowSchema },
    ]),
    TokenModule,
    NotificationModule,
  ],
  controllers: [PostController],
  providers: [PostService],
})
export class PostModule {}
