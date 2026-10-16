# Optional system GnuPG provider

The Native Messaging helper connects CrypticPGP to an existing GnuPG keyring. It never reads or exports raw private-key material. Supported requests are limited to listing secret-key public metadata and decrypting supplied ciphertext with a selected fingerprint.

## Windows with Gpg4win/Kleopatra

From PowerShell in this directory, run .\\install-windows.ps1 -Browser Firefox.

For Chrome, build or load the extension, obtain its extension ID, then run .\\install-windows.ps1 -Browser Chrome -ChromiumExtensionId EXTENSION_ID.

Python 3 must be available. Gpg4win normally supplies gpg.exe; the installer records its detected path when it is available through PATH.

## Linux

Use ./install-linux.sh firefox for Firefox. For Google Chrome or Chromium, use ./install-linux.sh chrome EXTENSION_ID or ./install-linux.sh chromium EXTENSION_ID.

The helper invokes gpg without a shell and relies on the configured gpg-agent/Pinentry program for passphrase entry.
