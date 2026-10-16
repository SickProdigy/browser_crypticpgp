#!/usr/bin/env bash
set -euo pipefail

browser="${1:-firefox}"
chromium_id="${2:-}"
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
host_path="$script_dir/crypticpgp_host.py"
host_name="net.sickgaming.crypticpgp"

case "$browser" in
  firefox)
    manifest_dir="${HOME}/.mozilla/native-messaging-hosts"
    template="$script_dir/net.sickgaming.crypticpgp.firefox.json.template"
    ;;
  chrome)
    if [[ -z "$chromium_id" ]]; then
      printf 'Usage: %s chrome CHROMIUM_EXTENSION_ID\n' "$0" >&2
      exit 2
    fi
    manifest_dir="${HOME}/.config/google-chrome/NativeMessagingHosts"
    template="$script_dir/net.sickgaming.crypticpgp.chromium.json.template"
    ;;
  chromium)
    if [[ -z "$chromium_id" ]]; then
      printf 'Usage: %s chromium CHROMIUM_EXTENSION_ID\n' "$0" >&2
      exit 2
    fi
    manifest_dir="${HOME}/.config/chromium/NativeMessagingHosts"
    template="$script_dir/net.sickgaming.crypticpgp.chromium.json.template"
    ;;
  *)
    printf 'Browser must be firefox, chrome, or chromium.\n' >&2
    exit 2
    ;;
esac

manifest_path="$manifest_dir/$host_name.json"
mkdir -p "$manifest_dir"
chmod 700 "$host_path"
sed -e "s|__HOST_PATH__|$host_path|g" -e "s|__CHROMIUM_ID__|$chromium_id|g" "$template" > "$manifest_path"
chmod 600 "$manifest_path"
printf 'Installed CrypticPGP native host for %s at %s\n' "$browser" "$manifest_path"
