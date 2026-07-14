(() => {
  const labels = {
    gram: "Gram altın",
    ceyrek: "Çeyrek altın",
    yarim: "Yarım altın",
    tam: "Tam altın",
  };

  const apiKeys = {
    gram: "GRAM_ALTIN",
    ceyrek: "CEYREK_ALTIN",
    yarim: "YARIM_ALTIN",
    tam: "TAM_ALTIN",
  };

  const PRICE_SOURCES = [
    "https://cdn.jsdelivr.net/gh/kessinc/darphane@main/altin.json",
    "https://raw.githubusercontent.com/kessinc/darphane/main/altin.json",
  ];

  const config = window.SITE_CONFIG || {};
  const options = document.querySelectorAll(".gold-option");
  const sendBtn = document.getElementById("sendBtn");
  const selectHint = document.getElementById("selectHint");
  const ibanPanel = document.getElementById("ibanPanel");
  const ibanNumber = document.getElementById("ibanNumber");
  const selectedGoldLabel = document.getElementById("selectedGoldLabel");
  const transferAmount = document.getElementById("transferAmount");
  const priceStatus = document.getElementById("priceStatus");
  const copyBtn = document.getElementById("copyBtn");
  const againBtn = document.getElementById("againBtn");

  let selected = null;
  let prices = {};

  const money = new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  });

  const transferValue = document.getElementById("transferValue");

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

  function renderPrices() {
    Object.keys(apiKeys).forEach((key) => {
      const el = document.querySelector(`[data-price="${key}"]`);
      if (!el) return;
      const value = prices[key];
      if (value == null) {
        el.textContent = "—";
        el.classList.add("is-loading");
        return;
      }
      el.textContent = `${money.format(value)} TL`;
      el.classList.remove("is-loading");
    });
  }

  async function fetchFrom(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadPrices() {
    priceStatus.classList.remove("is-error");
    priceStatus.textContent = "Fiyatlar yükleniyor…";
    document.querySelectorAll(".gold-price").forEach((el) => {
      el.textContent = "…";
      el.classList.add("is-loading");
    });

    let data = null;
    let lastError = null;

    for (const url of PRICE_SOURCES) {
      try {
        data = await fetchFrom(url);
        break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!data?.altin_ve_emtia) {
      priceStatus.textContent = "Fiyatlar şu an alınamadı. Yine de altın seçebilirsiniz.";
      priceStatus.classList.add("is-error");
      console.warn("Altın fiyatı yüklenemedi:", lastError);
      return;
    }

    const bag = data.altin_ve_emtia;
    prices = {};
    Object.entries(apiKeys).forEach(([key, apiKey]) => {
      const item = bag[apiKey];
      const raw = item?.satis ?? item?.alis;
      const num = Number(raw);
      if (Number.isFinite(num)) prices[key] = Math.round(num);
    });

    renderPrices();

    const updated = data.son_guncelleme
      ? `Güncel satış fiyatları · ${data.son_guncelleme}`
      : "Güncel satış fiyatları";
    priceStatus.textContent = updated;
  }

  options.forEach((btn) => {
    btn.addEventListener("click", () => selectGold(btn));
  });

  sendBtn.addEventListener("click", () => {
    if (!selected) return;
    selectedGoldLabel.textContent = labels[selected] || "Altın";

    if (prices[selected] != null && transferValue) {
      transferAmount.hidden = false;
      transferValue.textContent = `${money.format(prices[selected])} TL`;
    } else {
      transferAmount.hidden = true;
      if (transferValue) transferValue.textContent = "";
    }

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
  loadPrices();
})();
