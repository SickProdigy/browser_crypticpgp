import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

for (const browser of ["firefox", "chromium"]) {
  test(`${browser} manifest keeps required permissions narrow`, async () => {
    const manifest = JSON.parse(await readFile(new URL(`../src/${browser}/manifest.json`, import.meta.url)));
    assert.deepEqual([...manifest.permissions].sort(), ["activeTab", "scripting", "storage"]);
    assert.ok(!manifest.permissions.includes("<all_urls>"));
    assert.ok(!manifest.permissions.includes("nativeMessaging"));
    assert.ok(manifest.optional_permissions.includes("nativeMessaging"));
    assert.match(manifest.content_security_policy.extension_pages, /connect-src 'none'/);
  });
}
