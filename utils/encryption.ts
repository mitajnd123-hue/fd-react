import CryptoJS from "crypto-js";

const SECRET_KEY = CryptoJS.enc.Utf8.parse(process.env.NEXT_PUBLIC_API_CRYPTO_KEY!);
// AES-CBC requires exactly 16 bytes; slice to 4 words to match PHP openssl strict IV handling
const _ivRaw = CryptoJS.enc.Utf8.parse(process.env.NEXT_PUBLIC_API_LEGACY_IV!);
const IV = CryptoJS.lib.WordArray.create(_ivRaw.words.slice(0, 4), 16);
const KEY = CryptoJS.SHA256(SECRET_KEY);

export function encryptPayload(data: unknown): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), KEY, {
    iv: IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
}
