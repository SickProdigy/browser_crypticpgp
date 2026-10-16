# CrypticPGP browser extension guidance

- CrypticPGP is browser-only. Do not add Native Messaging, GnuPG subprocesses, telemetry, remote scripts, CDNs, key servers, or a CrypticPGP web service.
- Store only passphrase-encrypted private keys in extension-local storage. Never use synchronized storage for keys and never persist passphrases or unlocked keys.
- Manual mode uses `activeTab`; persistent host access is optional and granted one forum origin at a time. Never require `<all_urls>`.
- Decrypted plaintext belongs in an extension-origin view, not the forum DOM.
- Bundle and pin cryptographic dependencies at build time. Runtime dependency loading is forbidden.
