import { encryptPayload } from "@/utils/encryption";
import { decryptPayload } from "@/utils/decryptPayload";

export const isEncryptionEnabled = (): boolean => {
  return process.env.API_ENCRYPTION_KEY === "TRUE";
};

/**
 * Encrypt data if encryption is enabled
 */
export const encryptIfEnabled = <T>(data: T): T  => {
  if (isEncryptionEnabled()) {
    return encryptPayload(data) as unknown as T;
  }
  return data;
};

export const decryptIfEnabled = <T>(data: T): T => {
  if (!data) return data;

  if (isEncryptionEnabled() && typeof data === "string") {
    return decryptPayload<T>(data);
  }

  return data;
};