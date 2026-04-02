import CryptoJS from "crypto-js";

const SECRET_KEY = CryptoJS.enc.Utf8.parse(process.env.NEXT_PUBLIC_API_CRYPTO_KEY!);
const IV = CryptoJS.enc.Utf8.parse(process.env.NEXT_PUBLIC_API_LEGACY_IV!);
const KEY = CryptoJS.SHA256(SECRET_KEY);

export function encryptPayload(data: unknown): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), KEY, {
    iv: IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
}
