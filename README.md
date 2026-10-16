# CrypticPGP

CrypticPGP is a planned Firefox and Chromium extension for encrypting and
decrypting OpenPGP messages alongside supported web applications, beginning
with MyBB forums.

CrypticPGP is browser-only. It will have no native GnuPG bridge,
developer-operated service, analytics, telemetry, remote scripts, CDN assets,
or automatic key-server lookup.

## Product direction

- Users import or generate a dedicated OpenPGP private key in an
  extension-owned settings page.
- Only a passphrase-encrypted private key is stored in local extension storage.
- Key material is never placed in synchronized browser storage.
- Passphrases and unlocked keys are never persisted.
- Manual mode uses `activeTab` and runs only after an explicit user action.
- Automatic integration requires optional permission for one user-approved
  forum origin at a time.
- Click-to-decrypt is the default. Per-site automatic decryption is an explicit
  opt-in and works only while the vault is unlocked.
- Plaintext is displayed in an extension-origin surface rather than inserted
  into the forum page DOM.
- OpenPGP dependencies are pinned and bundled at build time. Runtime network
  loading is forbidden.

The companion MyBB plugin publishes public keys and keeps private keys and
cryptographic operations out of the forum. See the host-relative repository
link [/sickprodigy/mybb_cryptic-pgp_plugin](/sickprodigy/mybb_cryptic-pgp_plugin).

## Intended MyBB workflow

1. Bob publishes his public key in the MyBB `Public PGP Key` profile field.
2. Alice opens a private message to Bob or replies to Bob in a thread.
3. Alice writes her message.
4. CrypticPGP offers **Encrypt Message for Bob**.
5. CrypticPGP validates Bob's public key, warns about fingerprint changes, and
   encrypts locally.
6. Only armored ciphertext is placed in the MyBB editor.
7. Alice separately chooses whether to submit the message.

## Permission policy

The initial manual mode should require only:

- `storage` for the encrypted local vault and settings;
- `activeTab` for temporary access after an explicit user action;
- `scripting` to insert the packaged integration into that active tab.

CrypticPGP must not request browsing history, cookies, downloads, clipboard,
web-request interception, native messaging, or required access to every site.
Persistent access is requested at runtime for a specific configured forum.

## Project status

This repository currently records the agreed security direction and design
backlog. The previous native-GnuPG prototype was intentionally excluded because
it conflicts with the browser-only product direction. Implementation work is
tracked in repository issues and is not yet ready for production use.

## Security

Read `SECURITY.md` and `docs/THREAT-MODEL.md` before contributing. Never place
real private keys, passphrases, plaintext messages, or production credentials
in source code, fixtures, logs, or issues.

## License
