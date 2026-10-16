# Architecture

## Trust boundary

CrypticPGP owns the key vault and cryptographic UI. A supported website may
provide public keys and ciphertext, but it must never receive a private key or
plaintext from CrypticPGP.

## Decryption

1. The user invokes CrypticPGP on the active tab.
2. A content script locates ASCII-armored OpenPGP messages.
3. The user chooses **Decrypt with CrypticPGP** for one message.
4. Ciphertext is passed to an extension-origin result surface.
5. That surface unlocks the encrypted private key for the operation and renders
   plaintext within the extension origin.

Automatic decryption is optional per configured forum and is disabled by
default. It operates only while the local vault is unlocked.

## Encryption

The MyBB adapter identifies the message recipient, requests the public key from
the companion plugin, validates and pins its fingerprint, and offers an
explicit **Encrypt Message for Bob** action beside the editor. Only armored
ciphertext is placed back into the editor. Submission remains a distinct user
action.

Messages should be encrypted to both recipient and sender when the sender needs
