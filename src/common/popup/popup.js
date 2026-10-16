import * as openpgp from "../vendor/openpgp.min.mjs";

const api = globalThis.browser || globalThis.chrome;
const status = document.querySelector("#status");
const identity = document.querySelector("#identity");
const passphrase = document.querySelector("#passphrase");
const unlockButton = document.querySelector("#unlock");
const passphraseLabel = document.querySelector("#passphrase-label");
const [tab] = await api.tabs.query({ active: true, currentWindow: true });
const origin = tab?.url ? new URL(tab.url).origin : "";
const settings = await api.storage.local.get(["provider", "keyFingerprint", "privateKeyArmored", "unlockPolicy"]);

identity.textContent = settings.keyFingerprint
  ? `${settings.provider === "system" ? "System GnuPG" : "Imported key"} …${settings.keyFingerprint.slice(-16)}`
  : "No key provider configured.";

if (settings.provider === "system") {
  passphrase.hidden = true;
  passphraseLabel.hidden = true;
  unlockButton.hidden = true;
}

unlockButton.addEventListener("click", async () => {
  try {
    if (!settings.privateKeyArmored) throw new Error("Configure an imported private key first.");
    const privateKey = await openpgp.readPrivateKey({ armoredKey: settings.privateKeyArmored });
    await openpgp.decryptKey({ privateKey, passphrase: passphrase.value });
    const sessionKey = settings.unlockPolicy === "browser_session" ? "unlock:browser" : `unlock:${origin}`;
    await api.storage.session.set({ [sessionKey]: passphrase.value });
    passphrase.value = "";
    status.textContent = settings.unlockPolicy === "browser_session"
      ? "Unlocked until the browser session ends."
      : "Unlocked for this site until the browser session ends.";
  } catch (error) {
    status.textContent = `Unlock failed: ${error.message}`;
  }
});

document.querySelector("#scan").addEventListener("click", async () => {
  try {
    const results = await api.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content/scan.js"]
    });
    const count = results.reduce((sum, result) => sum + (result.result?.added || 0), 0);
    status.textContent = count ? `Added ${count} decrypt button(s).` : "No armored messages found.";
  } catch (error) {
    status.textContent = `Could not scan this page: ${error.message}`;
  }
});

document.querySelector("#settings").addEventListener("click", () => api.runtime.openOptionsPage());
