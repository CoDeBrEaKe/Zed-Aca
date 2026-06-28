import {
  CallHandler,
  ExecutionContext,
  Injectable,
  HttpException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((res) => ({
        success: true,
        message: res?.message ?? null,
        data: res?.data ?? null,
      })),
      catchError((error: HttpException) => {
        throw error;
      }),
    );
  }
}
