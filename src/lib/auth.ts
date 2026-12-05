import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { ISessionUser, UserRole } from "@/types";

const JWT_SECRET = process.env.JWT_SECRET || "supermarket_pos_secret_key_2026_super_secure_random_string";
const TOKEN_COOKIE_NAME = "pos_session_token";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(plain: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export function signToken(user: ISessionUser): string {
  return jwt.sign(
    {
      userId: user.userId,
      username: user.username,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "12h" }
  );
}

export function verifyToken(token: string): ISessionUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as ISessionUser;
    return decoded;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<ISessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export { TOKEN_COOKIE_NAME };
