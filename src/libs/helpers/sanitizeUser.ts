export function sanitizeUser(user: any) {
  const obj = user.toObject?.() || user;
  const { password, verificationStatus, ...safe } = obj;
  return safe;
}
