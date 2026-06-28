import { ForbiddenException } from '@nestjs/common';
import { UserRole } from 'src/enums/user.enum';
import { AuthUser } from 'src/types/auth.user';

export function assertOwnerOrAdmin(params: {
  ownerId: string;
  authUser: AuthUser;
  message?: string;
}) {
  const {
    ownerId,
    authUser,
    message = 'غير مصرح لك بإجراء هذا الإجراء',
  } = params;

  const isOwner = ownerId.toString() === authUser._id.toString();
  const isAdmin = authUser.role === UserRole.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ForbiddenException(message);
  }

  return true;
}
