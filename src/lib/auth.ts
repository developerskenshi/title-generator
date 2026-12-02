import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "of_gen_session";

function getSecret(): string {
  return process.env.ACCESS_PASSWORD || "dev-password";
}

export function createSessionToken(): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update("authorized-team-session")
    .digest("hex");
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = createSessionToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export { COOKIE_NAME };
