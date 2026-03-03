import CryptoJS from "crypto-js";

const SECRET_KEY = CryptoJS.enc.Utf8.parse("my-super-secret-32-char-key!!");
const IV = CryptoJS.enc.Utf8.parse("1234567890123456");
const KEY = CryptoJS.SHA256(SECRET_KEY);

export function encryptPayload(data: unknown): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), KEY, {
    iv: IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
}
