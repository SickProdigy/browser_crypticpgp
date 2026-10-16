import importlib.util
import io
import json
from pathlib import Path
import struct
import unittest


HOST_PATH = Path(__file__).parents[1] / "native-host" / "crypticpgp_host.py"
SPEC = importlib.util.spec_from_file_location("crypticpgp_host", HOST_PATH)
host = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(host)


class NativeProtocolTests(unittest.TestCase):
    def test_round_trip_message(self):
        stream = io.BytesIO()
        host.write_message(stream, {"action": "example", "text": "hello"})
        stream.seek(0)
        self.assertEqual(
            host.read_message(stream),
            {"action": "example", "text": "hello"},
        )

    def test_rejects_oversized_message_before_reading_payload(self):
        stream = io.BytesIO(struct.pack("=I", host.MAX_MESSAGE_BYTES + 1))
        with self.assertRaisesRegex(ValueError, "exceeds"):
            host.read_message(stream)

    def test_rejects_non_object_json(self):
        payload = json.dumps(["not", "an", "object"]).encode()
        stream = io.BytesIO(struct.pack("=I", len(payload)) + payload)
        with self.assertRaisesRegex(ValueError, "JSON object"):
            host.read_message(stream)


class ValidationTests(unittest.TestCase):
    def test_decrypt_rejects_invalid_fingerprint(self):
        result = host.decrypt("ciphertext", "not-a-fingerprint")
        self.assertFalse(result["ok"])
        self.assertIn("fingerprint", result["error"])

    def test_unknown_action_is_rejected(self):
        result = host.handle_message({"action": "runAnything"})
        self.assertFalse(result["ok"])


    def test_selected_primary_fingerprint_accepts_its_decryption_subkey(self):
        primary = "A" * 40
        subkey = "B" * 40
        status = f"[GNUPG:] DECRYPTION_KEY {subkey} {primary} u\n".encode()
        self.assertTrue(host.decryption_used_fingerprint(status, primary))
        self.assertTrue(host.decryption_used_fingerprint(status, subkey))
        self.assertFalse(host.decryption_used_fingerprint(status, "C" * 40))


if __name__ == "__main__":
    unittest.main()
