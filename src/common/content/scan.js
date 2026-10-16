(() => {
  const api = globalThis.browser || globalThis.chrome;
  const begin = "-----BEGIN PGP MESSAGE-----";
  const end = "-----END PGP MESSAGE-----";
  let added = 0;

  for (const element of document.querySelectorAll("pre, code, .post_body, .post_content, [id^='message_']")) {
    if (element.dataset.crypticPgpScanned === "1") continue;
    const text = element.textContent || "";
    const start = text.indexOf(begin);
    const finish = text.indexOf(end, start);
    if (start < 0 || finish < 0) continue;

    element.dataset.crypticPgpScanned = "1";
    const ciphertext = text.slice(start, finish + end.length);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Decrypt with CrypticPGP";
    button.addEventListener("click", async () => {
      button.disabled = true;
      const response = await api.runtime.sendMessage({
        action: "stashCiphertext",
        ciphertext,
        origin: location.origin
      });
      if (!response?.ok) {
        button.disabled = false;
        button.textContent = response?.error || "Decryption unavailable";
        return;
      }
      const frame = document.createElement("iframe");
      frame.src = api.runtime.getURL(`result/result.html?token=${encodeURIComponent(response.token)}`);
      frame.title = "CrypticPGP decrypted message";
      frame.style.cssText = "display:block;width:100%;min-height:18rem;border:1px solid #777;border-radius:6px;margin:.75rem 0";
      element.insertAdjacentElement("afterend", frame);
      button.remove();
    });
    element.insertAdjacentElement("beforebegin", button);
    added++;
  }

  return { added };
})();
