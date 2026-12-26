import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string | null | undefined,
): Promise<boolean> {
  // Do the same work when the account does not exist, so timing does not reveal it.
  const [saltHex, keyHex] = (
    stored ?? `${"0".repeat(32)}:${"0".repeat(KEY_LENGTH * 2)}`
  ).split(":");
  const key = await derive(password, Buffer.from(saltHex, "hex"));
  const matches = timingSafeEqual(key, Buffer.from(keyHex, "hex"));
  return Boolean(stored) && matches;
}
