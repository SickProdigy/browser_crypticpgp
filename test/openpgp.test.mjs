import assert from "node:assert/strict";
import test from "node:test";
import * as openpgp from "openpgp";

test("a passphrase-protected imported key decrypts an armored message", async () => {
  const passphrase = "test-only-passphrase";
  const { privateKey, publicKey } = await openpgp.generateKey({
    type: "ecc",
    curve: "curve25519",
    userIDs: [{ name: "CrypticPGP Test" }],
    passphrase,
    format: "armored"
  });
  const message = await openpgp.createMessage({ text: "local plaintext" });
  const ciphertext = await openpgp.encrypt({
    message,
    encryptionKeys: await openpgp.readKey({ armoredKey: publicKey })
  });
  const lockedKey = await openpgp.readPrivateKey({ armoredKey: privateKey });
  assert.equal(lockedKey.isDecrypted(), false);
  const decryptionKey = await openpgp.decryptKey({ privateKey: lockedKey, passphrase });
  const result = await openpgp.decrypt({
    message: await openpgp.readMessage({ armoredMessage: ciphertext }),
    decryptionKeys: decryptionKey
  });
  assert.equal(result.data, "local plaintext");
});
