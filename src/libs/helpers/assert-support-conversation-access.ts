import { UserRole } from 'src/enums/user.enum';
import { AuthUser } from 'src/types/auth.user';
import { messages } from './messages';
import { ForbiddenException } from '@nestjs/common';

export function assertSupportConversationAccess({
  studentId,
  authUser,
}: {
  studentId: any;
  authUser: AuthUser;
}) {
  const normalizedStudentId =
    typeof studentId === 'object' && studentId !== null
      ? studentId._id?.toString()
      : studentId?.toString();

  const isOwner = normalizedStudentId === authUser._id.toString();

  const isSupportOrAdmin =
    authUser.role === UserRole.SUPPORT || authUser.role === UserRole.ADMIN;

  if (!isOwner && !isSupportOrAdmin) {
    throw new ForbiddenException(messages.supportConversation.unauthorized);
  }
}
