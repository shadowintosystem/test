const PW = {
  admin: process.env.ADMIN_PW,
  hogan: process.env.HOGAN_PW,
  pure: process.env.PURE_PW,
  bahr: process.env.BAHR_PW,
};
export function who(pw) {
  if (!pw) return null;
  const v = String(pw).trim().toUpperCase();
  return Object.keys(PW).find((k) => PW[k] && PW[k].trim().toUpperCase() === v) || null;
}
