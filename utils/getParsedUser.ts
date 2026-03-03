import { decryptPayload } from "@/utils/decryptPayload";
export function getParsedUser<T = unknown>(user: T | string | null | undefined): T | null {
  const isEncryptionEnabled =
    process.env.API_ENCRYPTION_KEY === "TRUE";

  if (!user) return null;

  if (isEncryptionEnabled && typeof user === "string") {
    try {
      return decryptPayload(user) as T;
    } catch (error) {
      console.error("User decryption failed:", error);
      return null;
    }
  }

  return user as T;
}
