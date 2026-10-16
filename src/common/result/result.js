import * as openpgp from "../vendor/openpgp.min.mjs";

const api = globalThis.browser || globalThis.chrome;
const token = new URL(location.href).searchParams.get("token");
const request = await api.runtime.sendMessage({ action: "takeCiphertext", token });
const settings = await api.storage.local.get(["provider", "privateKeyArmored", "keyFingerprint", "unlockPolicy"]);
const form = document.querySelector("#unlock");
const passphraseInput = document.querySelector("#passphrase");
const status = document.querySelector("#status");
const output = document.querySelector("#plaintext");
document.querySelector("#identity").textContent = settings.keyFingerprint
  ? `Identity …${settings.keyFingerprint.slice(-16)}`
  : "No key identity configured.";

if (!request?.ok) {
  form.hidden = true;
  status.textContent = request?.error || "The decryption request expired.";
} else if (settings.provider === "system") {
  form.hidden = true;
  decryptWithSystem();
} else {
  useSessionUnlock();
}

async function useSessionUnlock() {
  if (settings.unlockPolicy === "each_message") return;
  const sessionKey = settings.unlockPolicy === "browser_session" ? "unlock:browser" : `unlock:${request.origin}`;
  const stored = await api.storage.session.get(sessionKey);
  if (stored[sessionKey]) {
    passphraseInput.value = stored[sessionKey];
    await decryptImported();
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await decryptImported();
});

async function decryptImported() {
  status.textContent = "Decrypting locally…";
  try {
    if (!settings.privateKeyArmored) throw new Error("No imported private key is configured.");
    const privateKey = await openpgp.readPrivateKey({ armoredKey: settings.privateKeyArmored });
    const decryptionKey = await openpgp.decryptKey({ privateKey, passphrase: passphraseInput.value });
    const message = await openpgp.readMessage({ armoredMessage: request.ciphertext });
    const result = await openpgp.decrypt({ message, decryptionKeys: decryptionKey });
    if (settings.unlockPolicy !== "each_message") {
      const sessionKey = settings.unlockPolicy === "browser_session" ? "unlock:browser" : `unlock:${request.origin}`;
      await api.storage.session.set({ [sessionKey]: passphraseInput.value });
    }
    showPlaintext(result.data);
  } catch (error) {
    status.textContent = `Decryption failed: ${error.message}`;
  } finally {
    passphraseInput.value = "";
  }
}

async function decryptWithSystem() {
  status.textContent = "Asking system GnuPG to decrypt…";
  try {
    const response = await api.runtime.sendMessage({
      action: "decryptWithGpg",
      ciphertext: request.ciphertext,
      keyFingerprint: settings.keyFingerprint
    });
    if (!response?.ok) throw new Error(response?.error || "System GnuPG decryption failed.");
    showPlaintext(response.plaintext);
  } catch (error) {
    status.textContent = `Decryption failed: ${error.message}`;
  }
}

function showPlaintext(value) {
  output.textContent = value;
  output.hidden = false;
  form.remove();
  status.textContent = "Decrypted locally. Plaintext was not inserted into the website.";
}
