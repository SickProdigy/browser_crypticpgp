const api = globalThis.browser || globalThis.chrome;
const HOST_NAME = "net.sickgaming.crypticpgp";
const MAX_MESSAGE_CHARS = 1024 * 1024;

api.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message).then(sendResponse).catch((error) => {
    sendResponse({ ok: false, error: error.message });
  });
  return true;
});

async function handleMessage(message) {
  if (!message || typeof message.action !== "string") {
    return { ok: false, error: "Invalid request." };
  }

  if (message.action === "stashCiphertext") {
    if (typeof message.ciphertext !== "string" || message.ciphertext.length > MAX_MESSAGE_CHARS) {
      return { ok: false, error: "Invalid or oversized ciphertext." };
    }
    const token = crypto.randomUUID();
    await api.storage.session.set({
      [`ciphertext:${token}`]: {
        ciphertext: message.ciphertext,
        origin: message.origin,
        createdAt: Date.now()
      }
    });
    return { ok: true, token };
  }

  if (message.action === "takeCiphertext") {
    const key = `ciphertext:${message.token}`;
    const stored = await api.storage.session.get(key);
    await api.storage.session.remove(key);
    const item = stored[key];
    if (!item || Date.now() - item.createdAt > 60_000) {
      return { ok: false, error: "The decryption request expired." };
    }
    return { ok: true, ...item };
  }

  if (message.action === "listGpgKeys") {
    return api.runtime.sendNativeMessage(HOST_NAME, { action: "listSecretKeys" });
  }

  if (message.action === "decryptWithGpg") {
    return api.runtime.sendNativeMessage(HOST_NAME, {
      action: "decrypt",
      ciphertext: message.ciphertext,
      keyFingerprint: message.keyFingerprint
    });
  }

  return { ok: false, error: "Unsupported request." };
}
