#!/usr/bin/env python3
"""Native Messaging bridge between CrypticPGP and the local gpg executable."""

from __future__ import annotations

import json
import os
import re
import struct
import subprocess
import sys
from typing import BinaryIO

MAX_MESSAGE_BYTES = 2 * 1024 * 1024
GPG_TIMEOUT_SECONDS = 120
FINGERPRINT_RE = re.compile(r"^[0-9A-Fa-f]{40,64}$")
DECRYPTION_KEY_RE = re.compile(
    rb"\[GNUPG:\] DECRYPTION_KEY ([0-9A-Fa-f]+) ([0-9A-Fa-f]+)"
)


def read_message(stream: BinaryIO) -> dict | None:
    header = stream.read(4)
    if not header:
        return None
    if len(header) != 4:
        raise ValueError("Incomplete Native Messaging header")
    length = struct.unpack("=I", header)[0]
    if length > MAX_MESSAGE_BYTES:
        raise ValueError("Native message exceeds the 2 MiB limit")
    payload = stream.read(length)
    if len(payload) != length:
        raise ValueError("Incomplete Native Messaging payload")
    message = json.loads(payload.decode("utf-8"))
    if not isinstance(message, dict):
        raise ValueError("Native message must be a JSON object")
    return message


def write_message(stream: BinaryIO, message: dict) -> None:
    payload = json.dumps(message, ensure_ascii=False).encode("utf-8")
    stream.write(struct.pack("=I", len(payload)))
    stream.write(payload)
    stream.flush()


def gpg_path() -> str:
    return os.environ.get("CRYPTICPGP_GPG_EXECUTABLE") or "gpg"


def list_secret_keys() -> dict:
    completed = subprocess.run(
        [gpg_path(), "--batch", "--with-colons", "--list-secret-keys", "--fingerprint"],
        capture_output=True,
        check=False,
        timeout=GPG_TIMEOUT_SECONDS,
    )
    if completed.returncode != 0:
        return {"ok": False, "error": safe_gpg_error(completed.stderr)}

    keys: list[dict[str, str]] = []
    current: dict[str, str] | None = None
    for raw_line in completed.stdout.decode("utf-8", "replace").splitlines():
        fields = raw_line.split(":")
        record_type = fields[0]
        if record_type == "sec":
            current = {"fingerprint": "", "uid": ""}
            keys.append(current)
        elif current is not None and record_type == "fpr" and not current["fingerprint"]:
            current["fingerprint"] = fields[9]
        elif current is not None and record_type == "uid" and not current["uid"]:
            current["uid"] = decode_gpg_field(fields[9])

    return {"ok": True, "keys": [key for key in keys if key["fingerprint"]]}


def decrypt(ciphertext: object, fingerprint: object) -> dict:
    if not isinstance(ciphertext, str) or not ciphertext:
        return {"ok": False, "error": "Ciphertext is required."}
    if len(ciphertext.encode("utf-8")) > MAX_MESSAGE_BYTES:
        return {"ok": False, "error": "Ciphertext exceeds the 2 MiB limit."}
    if not isinstance(fingerprint, str) or not FINGERPRINT_RE.fullmatch(fingerprint):
        return {"ok": False, "error": "A valid GPG key fingerprint is required."}

    try:
        completed = subprocess.run(
            [
                gpg_path(),
                "--no-options",
                "--no-auto-key-retrieve",
                "--no-auto-key-locate",
                "--status-fd",
                "2",
                "--try-secret-key",
                fingerprint.upper(),
                "--decrypt",
            ],
            input=ciphertext.encode("utf-8"),
            capture_output=True,
            check=False,
            timeout=GPG_TIMEOUT_SECONDS,
        )
    except subprocess.TimeoutExpired:
        return {"ok": False, "error": "GPG decryption timed out."}
    except OSError as error:
        return {"ok": False, "error": f"Could not start GPG: {error}"}

    if completed.returncode != 0:
        return {"ok": False, "error": safe_gpg_error(completed.stderr)}
    if not decryption_used_fingerprint(completed.stderr, fingerprint):
        return {"ok": False, "error": "GPG used a different private key than the selected identity."}
    return {"ok": True, "plaintext": completed.stdout.decode("utf-8", "replace")}


def handle_message(message: dict) -> dict:
    action = message.get("action")
    try:
        if action == "listSecretKeys":
            return list_secret_keys()
        if action == "decrypt":
            return decrypt(message.get("ciphertext"), message.get("keyFingerprint"))
        return {"ok": False, "error": "Unsupported native-host action."}
    except subprocess.TimeoutExpired:
        return {"ok": False, "error": "GPG operation timed out."}
    except OSError as error:
        return {"ok": False, "error": f"Could not start GPG: {error}"}


def decode_gpg_field(value: str) -> str:
    return re.sub(
        r"\\x([0-9A-Fa-f]{2})",
        lambda match: bytes.fromhex(match.group(1)).decode("latin-1"),
        value,
    )


def decryption_used_fingerprint(status: bytes, fingerprint: str) -> bool:
    selected = fingerprint.upper()
    return any(
        selected in (subkey.decode("ascii").upper(), primary.decode("ascii").upper())
        for subkey, primary in DECRYPTION_KEY_RE.findall(status)
    )


def safe_gpg_error(stderr: bytes) -> str:
    message = stderr.decode("utf-8", "replace").strip()
    return message[-2000:] if message else "GPG operation failed."


def main() -> int:
    try:
        while True:
            message = read_message(sys.stdin.buffer)
            if message is None:
                return 0
            write_message(sys.stdout.buffer, handle_message(message))
    except Exception as error:  # A browser needs a framed error whenever possible.
        try:
            write_message(sys.stdout.buffer, {"ok": False, "error": str(error)})
        except Exception:
            pass
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
