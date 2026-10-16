import * as openpgp from "../vendor/openpgp.min.mjs";

const api = globalThis.browser || globalThis.chrome;
const status = document.querySelector("#status");
const keySelect = document.querySelector("#gpg-keys");
const saved = await api.storage.local.get(["provider", "keyFingerprint", "unlockPolicy"]);
document.querySelector(`input[name="provider"][value="${saved.provider || "imported"}"]`).checked = true;
document.querySelector("#unlock-policy").value = saved.unlockPolicy || "site_session";

document.querySelector("#save-imported").addEventListener("click", async () => {
  status.textContent = "Validating locally…";
  try {
    const armoredKey = document.querySelector("#private-key").value.trim();
    const passphrase = document.querySelector("#import-passphrase").value;
    if (!armoredKey.startsWith("-----BEGIN PGP PRIVATE KEY BLOCK-----")) {
      throw new Error("Paste an ASCII-armored OpenPGP private key.");
    }
    if (!passphrase) throw new Error("A passphrase-protected key is required.");
    const privateKey = await openpgp.readPrivateKey({ armoredKey });
    if (privateKey.isDecrypted()) {
      throw new Error("Unprotected private keys are not stored. Protect the key first.");
    }
    const unlocked = await openpgp.decryptKey({ privateKey, passphrase });
    const fingerprint = privateKey.getFingerprint().toUpperCase();
    await api.storage.local.set({
      provider: "imported",
      privateKeyArmored: armoredKey,
      publicKeyArmored: unlocked.toPublic().armor(),
      keyFingerprint: fingerprint
    });
    document.querySelector("#private-key").value = "";
    document.querySelector("#import-passphrase").value = "";
    status.textContent = `Saved encrypted key …${fingerprint.slice(-16)}.`;
  } catch (error) {
    status.textContent = error.message;
  }
});

document.querySelector("#connect-gpg").addEventListener("click", async () => {
  try {
    const granted = await api.permissions.request({ permissions: ["nativeMessaging"] });
    if (!granted) throw new Error("Native Messaging permission was not granted.");
    const response = await api.runtime.sendMessage({ action: "listGpgKeys" });
    if (!response?.ok) throw new Error(response?.error || "The local helper is unavailable.");
    keySelect.replaceChildren();
    for (const key of response.keys) {
      const option = document.createElement("option");
      option.value = key.fingerprint;
      option.textContent = `${key.uid || "Unnamed key"} — ${key.fingerprint}`;
      keySelect.append(option);
    }
    keySelect.disabled = response.keys.length === 0;
    document.querySelector("#save-gpg").disabled = response.keys.length === 0;
    status.textContent = response.keys.length ? `Found ${response.keys.length} secret key(s).` : "No secret keys found.";
  } catch (error) {
    status.textContent = `GnuPG connection failed: ${error.message}`;
  }
});

document.querySelector("#save-gpg").addEventListener("click", async () => {
  await api.storage.local.set({ provider: "system", keyFingerprint: keySelect.value });
  await api.storage.local.remove(["privateKeyArmored", "publicKeyArmored"]);
  status.textContent = `Using system key …${keySelect.value.slice(-16)}.`;
});

document.querySelector("#save-policy").addEventListener("click", async () => {
  await api.storage.local.set({ unlockPolicy: document.querySelector("#unlock-policy").value });
  await api.storage.session.clear();
  status.textContent = "Unlock policy saved; existing session unlocks were cleared.";
});

document.querySelector("#remove-key").addEventListener("click", async () => {
  await api.storage.local.remove(["provider", "privateKeyArmored", "publicKeyArmored", "keyFingerprint"]);
  await api.storage.session.clear();
  status.textContent = "Configured key removed from CrypticPGP.";
});
