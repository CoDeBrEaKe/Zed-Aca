import { Types } from 'mongoose';
import { UserRole, VerificationStatus } from 'src/enums/user.enum';

export interface AuthUser {
  _id: Types.ObjectId;
  fullname: string;
  email: string;
  password: string;
  role: UserRole;
  avatar: string;
  isVerified: boolean;
  lastSeen: Date | null;
  isBanned: boolean;
  verificationStatus: VerificationStatus;
  idCardImage: string;
  selfieImage: string;
  refreshToken: string;
}
