# CrypticPGP browser extension guidance

- CrypticPGP has two explicit key providers: an imported encrypted-key vault and an optional, narrowly allowlisted Native Messaging bridge to the user's existing GnuPG keyring. Do not add telemetry, remote scripts, CDNs, key servers, or a CrypticPGP web service.
- Store only passphrase-encrypted private keys in extension-local storage. Never use synchronized storage for keys and never persist passphrases or unlocked keys.
- Manual mode uses `activeTab`; persistent host access is optional and granted one forum origin at a time. Never require `<all_urls>`.
- Decrypted plaintext belongs in an extension-origin view, not the forum DOM.
- Bundle and pin cryptographic dependencies at build time. Runtime dependency loading is forbidden.
