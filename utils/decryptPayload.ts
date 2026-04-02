import CryptoJS from "crypto-js";

const SECRET = process.env.NEXT_PUBLIC_API_CRYPTO_KEY!;
const KEY = CryptoJS.SHA256(SECRET);
const IV = CryptoJS.enc.Utf8.parse(process.env.NEXT_PUBLIC_API_LEGACY_IV!);

export function decryptPayload<T = unknown>(encrypted: string): T {
  try {
    const decrypted = CryptoJS.AES.decrypt(encrypted, KEY, {
      iv: IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    // const decrypted = CryptoJS.AES.decrypt(
    //   {
    //     ciphertext: CryptoJS.enc.Base64.parse(encrypted),
    //   },
    //   KEY,
    //   {
    //     iv: IV,
    //     mode: CryptoJS.mode.CBC,
    //     padding: CryptoJS.pad.Pkcs7,
    //   },
    // );

    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

    if (!decryptedText) {
      throw new Error("Invalid encrypted payload");
    }

    return JSON.parse(decryptedText) as T;
  } catch (error) {
    throw new Error("Invalid encrypted payload");
  }
}
