# Threat model

## Intended protections

- MyBB database disclosure does not reveal private keys or message plaintext.
- CrypticPGP does not submit private keys to a forum or third-party service.
- Unrelated websites receive no extension access without a user gesture or an
  explicit per-origin permission grant.
- Forum page scripts cannot directly read plaintext rendered in an
  extension-origin surface.
- No CrypticPGP telemetry service exists.

## Out of scope or incomplete protections

- A malicious or compromised CrypticPGP release while a key is unlocked.
- A compromised browser, operating system, keyboard, or screen capture tool.
- Traffic metadata such as participants, timestamps, and ciphertext size.
- A compromised forum substituting a public key before its fingerprint is
  independently verified.
- Key loss when the user has no encrypted backup.
- Browser extension APIs or origin-isolation defects.

## Release blockers

Fingerprint pinning and key-change warnings, sender signatures, encrypted key
backup, dependency review, reproducible builds, and independent security review
are required before a stable release. Security-sensitive browser behavior must
be tested in both Firefox and Chromium rather than inferred from one browser.
