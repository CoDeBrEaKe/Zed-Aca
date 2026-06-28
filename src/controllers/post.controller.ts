import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PostService } from 'src/services/post.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import type { RequestWithUser } from 'src/types/express';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';

@Controller('/api/posts')
@UseGuards(AuthGuard)
@UseInterceptors(ResponseInterceptor)
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor([{ name: 'images', maxCount: 5 }]))
  createPost(
    @Req() req: RequestWithUser,
    @Body('content') content: string,
    @UploadedFiles() files: { images?: Express.Multer.File[] },
  ) {
    return this.postService.createPost(
      req.user._id,
      content,
      files.images ?? [],
    );
  }

  @Get()
  getPosts(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.postService.getPosts(Number(page), Number(limit));
  }

  @Get(':postId')
  getPostById(@Param('postId') postId: Types.ObjectId) {
    return this.postService.getPostById(postId);
  }

  @Put(':postId')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'images', maxCount: 5 }]))
  updatePost(
    @Req() req: RequestWithUser,
    @Param('postId') postId: Types.ObjectId,
    @Body('content') content: string,
    @UploadedFiles() files: { images?: Express.Multer.File[] },
  ) {
    return this.postService.updatePost(
      postId,
      req.user,
      content,
      files.images ?? [],
    );
  }

  @Delete(':postId')
  deletePost(
    @Req() req: RequestWithUser,
    @Param('postId') postId: Types.ObjectId,
  ) {
    return this.postService.deletePost(postId, req.user);
  }
}
