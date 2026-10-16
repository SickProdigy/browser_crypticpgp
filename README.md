# CrypticPGP

CrypticPGP is a Firefox and Chromium extension for encrypting and decrypting
OpenPGP messages alongside supported web applications, beginning with MyBB.

It supports two local key providers:

- **System GnuPG** uses an optional, narrowly scoped Native Messaging helper.
  GnuPG/Gpg4win retains the private key and gpg-agent/Pinentry handles access.
  CrypticPGP stores only the selected fingerprint.
- **Imported key** stores only passphrase-protected private-key armor in local,
  non-synchronized extension storage.

CrypticPGP has no developer-operated service, analytics, telemetry, remote
scripts, CDN assets, or automatic key-server lookup.

## Implemented MVP

- Shared Firefox and Chromium Manifest V3 builds.
- Minimal required permissions: activeTab, scripting, and storage.
- Optional nativeMessaging permission for system GnuPG users.
- Imported encrypted-key validation and local storage.
- System secret-key identity selection by fingerprint.
- Three imported-key unlock policies: per site, per browser session, or every message.
- Explicit active-tab scan and per-message decrypt buttons.
- Plaintext rendered in an extension-origin frame instead of the website DOM.
- Pinned and locally bundled OpenPGP.js dependency.
- Native helper input limits, command allowlisting, and GnuPG timeout.

This remains development software and has not received independent security review.

## MyBB workflow

1. Bob publishes his public key through the companion MyBB plugin.
2. Alice opens a private message to Bob or replies in a thread.
3. Alice writes her message.
4. CrypticPGP offers **Encrypt Message for Bob**.
5. CrypticPGP validates the public key and encrypts locally.
6. Only armored ciphertext is placed in the MyBB editor.
7. Alice separately chooses whether to submit.

Editor-side encryption and fingerprint pinning remain tracked work. The companion repository is [/sickprodigy/mybb_cryptic-pgp_plugin](/sickprodigy/mybb_cryptic-pgp_plugin).

## Permissions

Required permissions are storage, activeTab, and scripting. Native Messaging is optional and requested only when the user selects system GnuPG. Persistent access to a specific forum origin will remain optional.

CrypticPGP does not request browsing history, cookies, downloads, clipboard, web-request interception, or required access to every website.

## Build and test

Requirements: Node.js 20+, npm, Python 3 for native-helper tests, and GnuPG for the optional system provider.

    npm ci
    npm test
    python3 -m unittest discover -s tests -v
    npm run build

Build output is written to dist/firefox/ and dist/chromium/.

See native-host/README.md to install the optional GnuPG helper. Windows users with Kleopatra normally already have GnuPG through Gpg4win.

## Security

Read SECURITY.md and docs/THREAT-MODEL.md. Never place real private keys, passphrases, plaintext messages, or production credentials in source code, fixtures, logs, or issues.

## License

MIT
