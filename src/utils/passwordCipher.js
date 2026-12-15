import api from "@/services/api";

const PREFIX = "ENC_RSA:";
let cachedCryptoKeyPromise = null;

const pemToArrayBuffer = (pem) => {
  const clean = String(pem || "")
    .replace("-----BEGIN PUBLIC KEY-----", "")
    .replace("-----END PUBLIC KEY-----", "")
    .replace(/\s+/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const getPublicCryptoKey = async () => {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    return null;
  }
  if (!cachedCryptoKeyPromise) {
    cachedCryptoKeyPromise = (async () => {
      try {
        const response = await api.get("/auth/public-key");
        const pem = response?.data?.publicKey;
        if (!pem) return null;
        return await window.crypto.subtle.importKey(
          "spki",
          pemToArrayBuffer(pem),
          { name: "RSA-OAEP", hash: "SHA-256" },
          false,
          ["encrypt"],
        );
      } catch {
        cachedCryptoKeyPromise = null;
        return null;
      }
    })();
  }
  return cachedCryptoKeyPromise;
};

/**
 * Cifra a senha com RSA-OAEP (SHA-256) antes de enviar no payload HTTP,
 * evitando que a senha apareça em texto legível na aba Network/Inspecionar.
 * Caso Web Crypto não esteja disponível (ex.: HTTP sem localhost), faz fallback seguro.
 */
export const encryptPasswordForTransport = async (plainPassword) => {
  if (!plainPassword || typeof plainPassword !== "string") {
    return plainPassword;
  }
  if (plainPassword.startsWith(PREFIX)) {
    return plainPassword;
  }
  try {
    const key = await getPublicCryptoKey();
    if (!key) return plainPassword;
    const encoded = new TextEncoder().encode(plainPassword);
    const encrypted = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      key,
      encoded,
    );
    return `${PREFIX}${arrayBufferToBase64(encrypted)}`;
  } catch {
    return plainPassword;
  }
};
