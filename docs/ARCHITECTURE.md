# Architecture

## Trust boundary

CrypticPGP owns the cryptographic UI. A supported website may provide public keys and ciphertext, but it must never receive a private key or decrypted plaintext from CrypticPGP.

## Key providers

### System GnuPG

An optional Native Messaging helper exposes only fixed operations: list secret-key public metadata and decrypt ciphertext with a selected fingerprint. It executes GnuPG without a shell. GnuPG retains all private-key material and gpg-agent/Pinentry handles access.

### Imported encrypted key

The extension accepts only passphrase-protected private-key armor. It stores encrypted armor in local storage, never synchronized storage. Unlock secrets live only in browser-managed session storage, which is cleared when the browser session ends. Every-message mode retains no passphrase after the operation.

## Site unlock model

Manual scanning requires a toolbar action and activeTab. Imported-key users can unlock only the current origin, the current browser session, or each message individually. Persistent site access is optional and is not part of the initial automatic-scanning implementation.

## Decryption

1. The user invokes CrypticPGP on the active tab.
2. A packaged content script locates armored OpenPGP messages.
3. The user selects **Decrypt with CrypticPGP**.
4. Ciphertext is transferred through extension messaging.
5. The selected provider decrypts locally.
6. Plaintext is rendered inside an extension-origin frame.

## Encryption

The planned MyBB adapter identifies the recipient, retrieves the public key from the companion plugin, validates and pins its fingerprint, and offers **Encrypt Message for Bob** beside the editor. Only armored ciphertext is placed into the editor, and submission remains a separate user action.
