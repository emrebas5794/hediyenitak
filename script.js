(() => {
  const labels = {
    gram: "Gram altın",
    ceyrek: "Çeyrek altın",
    yarim: "Yarım altın",
    tam: "Tam altın",
  };

  const config = window.SITE_CONFIG || {};
  const options = document.querySelectorAll(".gold-option");
  const sendBtn = document.getElementById("sendBtn");
  const selectHint = document.getElementById("selectHint");
  const ibanPanel = document.getElementById("ibanPanel");
  const ibanNumber = document.getElementById("ibanNumber");
  const selectedGoldLabel = document.getElementById("selectedGoldLabel");
  const copyBtn = document.getElementById("copyBtn");
  const againBtn = document.getElementById("againBtn");

  let selected = null;

  function applyConfig() {
    if (config.iban) {
      ibanNumber.textContent = config.iban;
    }

    const gelin = config.gelin || "Ceren";
    const damat = config.damat || "Emre";
    const brand = document.querySelector(".brand");
    if (brand) {
      brand.innerHTML = `${damat} <span>&amp;</span> ${gelin}`;
    }
    document.title = `${damat} & ${gelin} — Dijital Altın`;

    const footer = document.querySelector(".site-footer p");
    if (footer) {
      footer.textContent = `Sevgiyle · ${damat} & ${gelin}`;
    }

    const hesapAdi = config.hesapAdi;
    const note = document.querySelector(".iban-note");
    if (note && hesapAdi) {
      note.textContent = `Hesap sahibi: ${hesapAdi}. Açıklama kısmına isminizi yazabilirsiniz.`;
    }
  }

  function selectGold(btn) {
    selected = btn.dataset.gold;
    options.forEach((el) => {
      const on = el === btn;
      el.setAttribute("aria-checked", on ? "true" : "false");
    });
    sendBtn.disabled = false;
    selectHint.classList.add("is-hidden");
    selectHint.textContent = "";
  }

  options.forEach((btn) => {
    btn.addEventListener("click", () => selectGold(btn));
  });

  sendBtn.addEventListener("click", () => {
    if (!selected) return;
    selectedGoldLabel.textContent = labels[selected] || "Altın";
    ibanPanel.hidden = false;
    ibanPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  againBtn.addEventListener("click", () => {
    ibanPanel.hidden = true;
    document.getElementById("altinlar").scrollIntoView({ behavior: "smooth" });
  });

  copyBtn.addEventListener("click", async () => {
    const raw = (config.iban || ibanNumber.textContent).replace(/\s/g, "");
    try {
      await navigator.clipboard.writeText(raw);
      copyBtn.textContent = "Kopyalandı";
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtn.textContent = "Kopyala";
        copyBtn.classList.remove("copied");
      }, 2000);
    } catch {
      copyBtn.textContent = "Seçip kopyalayın";
    }
  });

  applyConfig();
})();
