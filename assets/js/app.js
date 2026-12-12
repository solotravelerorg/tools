document.addEventListener("DOMContentLoaded", () => {
  // Header Mobile Nav & Network Dropdown
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mainNav.classList.toggle("open");
    });
  }

  const networkBtn = document.getElementById("networkMenuBtn");
  const networkMenu = document.getElementById("networkMenu");
  if (networkBtn && networkMenu) {
    networkBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = networkMenu.classList.toggle("open");
      networkBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      networkMenu.classList.remove("open");
      networkBtn.setAttribute("aria-expanded", "false");
    });
  }

  // 1. Hub Directory Category Pills
  const catPills = document.querySelectorAll(".st-cat-pill");
  const toolCards = document.querySelectorAll(".st-tool-card");
  if (catPills.length && toolCards.length) {
    catPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        catPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const cat = pill.dataset.cat;
        toolCards.forEach((card) => {
          card.classList.toggle("hidden", cat !== "all" && card.dataset.category !== cat);
        });
      });
    });
  }

  // 2. Single Supplement Calculator
  const ssBaseInput = document.getElementById("ssBasePrice");
  if (ssBaseInput) {
    const ssCurrency = document.getElementById("ssCurrency");
    const ssDays = document.getElementById("ssDays");
    const ssInputMode = document.getElementById("ssInputMode");
    const ssSuppField = document.getElementById("ssSuppField");
    const ssTotalField = document.getElementById("ssTotalField");
    const ssSupplement = document.getElementById("ssSupplement");
    const ssTotalInput = document.getElementById("ssTotalInput");
    const ssVerdictBanner = document.getElementById("ssVerdictBanner");
    const ssVerdictBadge = document.getElementById("ssVerdictBadge");
    const ssVerdictText = document.getElementById("ssVerdictText");
    const ssOutPercent = document.getElementById("ssOutPercent");
    const ssOutSuppAmt = document.getElementById("ssOutSuppAmt");
    const ssOutTotal = document.getElementById("ssOutTotal");
    const ssOutPerDay = document.getElementById("ssOutPerDay");
    const ssOutBasePerDay = document.getElementById("ssOutBasePerDay");
    const ssOutSavings = document.getElementById("ssOutSavings");
    const ssMeterFill = document.getElementById("ssMeterFill");
    const ssCopyShareBtn = document.getElementById("ssCopyShareBtn");

    // Hydrate from URL params if present
    const params = new URLSearchParams(window.location.search);
    if (params.has("base")) ssBaseInput.value = params.get("base");
    if (params.has("supp")) ssSupplement.value = params.get("supp");
    if (params.has("days")) ssDays.value = params.get("days");
    if (params.has("cur")) ssCurrency.value = params.get("cur");

    const symbols = { USD: "$", CAD: "CA$", EUR: "€", GBP: "£", AUD: "A$" };

    function computeSS() {
      const sym = symbols[ssCurrency.value] || "$";
      const base = Math.max(1, Number(ssBaseInput.value) || 0);
      const days = Math.max(1, Number(ssDays.value) || 1);
      const mode = ssInputMode.value;

      ssSuppField.classList.toggle("hidden", mode !== "supplement");
      ssTotalField.classList.toggle("hidden", mode !== "total");

      let supp = 0;
      let total = base;

      if (mode === "supplement") {
        supp = Math.max(0, Number(ssSupplement.value) || 0);
        total = base + supp;
        ssTotalInput.value = String(total);
      } else {
        total = Math.max(base, Number(ssTotalInput.value) || base);
        supp = Math.max(0, total - base);
        ssSupplement.value = String(supp);
      }

      const pct = (supp / base) * 100;
      const perDay = Math.round(total / days);
      const basePerDay = Math.round(base / days);
      const typicalAvgSupp = Math.round(base * 0.40);
      const diffVsAvg = typicalAvgSupp - supp;

      ssOutPercent.textContent = `${pct.toFixed(1)}%`;
      ssOutSuppAmt.textContent = `+${sym}${supp.toLocaleString()} ${ssCurrency.value}`;
      ssOutTotal.textContent = `${sym}${total.toLocaleString()}`;
      ssOutPerDay.textContent = `${sym}${perDay.toLocaleString()}/day`;
      ssOutBasePerDay.textContent = `vs. ${sym}${basePerDay.toLocaleString()}/day twin`;

      if (diffVsAvg >= 0) {
        ssOutSavings.textContent = `Saves ${sym}${diffVsAvg.toLocaleString()}`;
        ssOutSavings.className = "st-kpi-val text-green";
      } else {
        ssOutSavings.textContent = `+${sym}${Math.abs(diffVsAvg).toLocaleString()} over avg`;
        ssOutSavings.className = "st-kpi-val";
      }

      ssVerdictBanner.classList.remove("verdict-zero", "verdict-low", "verdict-high");
      if (pct === 0) {
        ssVerdictBanner.classList.add("verdict-zero");
        ssVerdictBadge.textContent = "Zero Supplement (0%) — Best Value";
        ssVerdictText.textContent = "Meets Solo Traveler's top Zero-Supplement tier with no single room penalty.";
      } else if (pct <= 15) {
        ssVerdictBanner.classList.add("verdict-low");
        ssVerdictBadge.textContent = `Low Supplement (${pct.toFixed(1)}%) — Meets ≤15% Cap`;
        ssVerdictText.textContent = "Passes Solo Traveler's ≤15% low-supplement benchmark.";
      } else {
        ssVerdictBanner.classList.add("verdict-high");
        ssVerdictBadge.textContent = `Above Benchmark (${pct.toFixed(1)}%)`;
        ssVerdictText.textContent = "Exceeds Solo Traveler's 15% cap. Ask the operator about waived-supplement departures.";
      }

      ssMeterFill.style.width = `${Math.min(100, pct)}%`;

      const nextUrl = `${window.location.pathname}?base=${base}&supp=${supp}&days=${days}&cur=${ssCurrency.value}`;
      if (window.history.replaceState) {
        window.history.replaceState({}, "", nextUrl);
      }
    }

    [ssBaseInput, ssDays, ssCurrency, ssInputMode, ssSupplement, ssTotalInput].forEach((el) => {
      el.addEventListener("input", computeSS);
      el.addEventListener("change", computeSS);
    });

    document.querySelectorAll("[data-ss-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [b, s, d] = btn.dataset.ssPreset.split(",");
        ssInputMode.value = "supplement";
        ssBaseInput.value = b;
        ssSupplement.value = s;
        ssDays.value = d;
        computeSS();
      });
    });

    if (ssCopyShareBtn) {
      ssCopyShareBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          ssCopyShareBtn.textContent = "Quote Link Copied!";
          setTimeout(() => { ssCopyShareBtn.textContent = "Copy Shareable Quote Link"; }, 1800);
        } catch {}
      });
    }

    computeSS();
  }

  // 3. Solo Trip Budget Estimator
  const bgDays = document.getElementById("bgDays");
  if (bgDays) {
    const bgFlights = document.getElementById("bgFlights");
    const bgLodging = document.getElementById("bgLodging");
    const bgFood = document.getElementById("bgFood");
    const bgTransit = document.getElementById("bgTransit");
    const bgActivities = document.getElementById("bgActivities");
    const bgBuffer = document.getElementById("bgBuffer");

    function computeBudget() {
      const days = Math.max(1, Number(bgDays.value) || 1);
      const flights = Math.max(0, Number(bgFlights.value) || 0);
      const lodging = Math.max(0, Number(bgLodging.value) || 0) * days;
      const food = Math.max(0, Number(bgFood.value) || 0) * days;
      const transit = Math.max(0, Number(bgTransit.value) || 0) * days;
      const activities = Math.max(0, Number(bgActivities.value) || 0) * days;
      const bufferPct = Number(bgBuffer.value) || 0;

      const subtotal = flights + lodging + food + transit + activities;
      const bufferAmt = Math.round(subtotal * (bufferPct / 100));
      const grand = subtotal + bufferAmt;
      const onGroundDaily = Math.round((lodging + food + transit + activities) / days);
      const allInDaily = Math.round(grand / days);

      const pct = (val) => (grand > 0 ? Math.round((val / grand) * 100) : 0);

      document.getElementById("bgOutGrand").textContent = `$${grand.toLocaleString()}`;
      document.getElementById("bgOutDailyTotal").textContent = `~$${allInDaily.toLocaleString()}/day all-in`;
      document.getElementById("bgOutOnGround").textContent = `$${onGroundDaily.toLocaleString()}/day`;

      document.getElementById("bgRowFlights").textContent = `$${flights.toLocaleString()} (${pct(flights)}%)`;
      document.getElementById("bgRowLodging").textContent = `$${lodging.toLocaleString()} (${pct(lodging)}%)`;
      document.getElementById("bgRowFood").textContent = `$${food.toLocaleString()} (${pct(food)}%)`;
      document.getElementById("bgRowTransit").textContent = `$${transit.toLocaleString()} (${pct(transit)}%)`;
      document.getElementById("bgRowActivities").textContent = `$${activities.toLocaleString()} (${pct(activities)}%)`;
      document.getElementById("bgRowBuffer").textContent = `$${bufferAmt.toLocaleString()} (${pct(bufferAmt)}%)`;
      document.getElementById("bgLodgingShare").textContent = `${pct(lodging)}%`;
    }

    [bgDays, bgFlights, bgLodging, bgFood, bgTransit, bgActivities, bgBuffer].forEach((el) => {
      el.addEventListener("input", computeBudget);
      el.addEventListener("change", computeBudget);
    });

    document.querySelectorAll("[data-bg-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [l, f, t, a, fl] = btn.dataset.bgPreset.split(",");
        bgLodging.value = l;
        bgFood.value = f;
        bgTransit.value = t;
        bgActivities.value = a;
        bgFlights.value = fl;
        computeBudget();
      });
    });

    computeBudget();
  }

  // 4. Solo Packing Checklist Builder
  const pkGrid = document.getElementById("pkChecklistGrid");
  if (pkGrid) {
    const PK_KEY = "st_packing_state_v1";
    const pkClimate = document.getElementById("pkClimate");
    const pkStyle = document.getElementById("pkStyle");
    const pkCustomItem = document.getElementById("pkCustomItem");
    const pkAddBtn = document.getElementById("pkAddBtn");
    const pkPrintBtn = document.getElementById("pkPrintBtn");
    const pkResetBtn = document.getElementById("pkResetBtn");

    let state = { checked: {}, custom: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(PK_KEY) || "null");
      if (saved) state = saved;
    } catch {}

    function savePkState() {
      localStorage.setItem(PK_KEY, JSON.stringify(state));
    }

    function getItemsByGroup() {
      const climate = pkClimate.value;
      const style = pkStyle.value;

      const groups = {
        "Solo Documents & Money": [
          "Passport (6+ months validity)",
          "Printed & digital travel insurance policy",
          "2 separate bank/credit cards (stored apart)",
          "Emergency local cash reserve",
          "Printed wallet ICE emergency card"
        ],
        "Solo Safety & Tech": [
          "Phone + unlocked eSIM / roaming plan",
          "10,000mAh portable power bank & cables",
          "Universal travel plug adapter",
          "Doorstop / portable travel door lock",
          "Crossbody anti-theft day bag"
        ],
        "Clothing & Footwear": [
          "Broken-in walking shoes",
          "Mix-and-match tops (5–6)",
          "Versatile trousers / bottoms (2–3)",
          "Underwear & socks (7 pairs + sink detergent sheet)",
          "Sleepwear"
        ]
      };

      if (climate === "warm") {
        groups["Clothing & Footwear"].push("Breathable sun hat & polarized sunglasses", "Reef-safe sunscreen & insect repellent", "Lightweight packable rain shell");
      } else if (climate === "cold") {
        groups["Clothing & Footwear"].push("Insulated packable down jacket", "Merino wool base layers", "Warm beanie, gloves & scarf");
      } else {
        groups["Clothing & Footwear"].push("Waterproof packable rain jacket", "Mid-layer fleece or cardigan", "Compact travel umbrella");
      }

      if (style === "active") {
        groups["Clothing & Footwear"].push("Daypack (18–22L) with sternum strap", "Refillable water bottle & blister plasters");
      } else if (style === "cruise") {
        groups["Clothing & Footwear"].push("Smart-casual dinner outfit", "Motion-sickness wristbands / tablets");
      }

      if (state.custom.length) {
        groups["Custom Items"] = state.custom;
      }
      return groups;
    }

    function renderChecklist() {
      const groups = getItemsByGroup();
      pkGrid.innerHTML = "";
      let total = 0;
      let done = 0;

      Object.entries(groups).forEach(([groupName, items]) => {
        const card = document.createElement("div");
        card.className = "st-pk-group";
        const h3 = document.createElement("h3");
        h3.textContent = groupName;
        card.appendChild(h3);

        const ul = document.createElement("ul");
        ul.className = "st-pk-list";

        items.forEach((item) => {
          total++;
          const isChecked = Boolean(state.checked[item]);
          if (isChecked) done++;

          const li = document.createElement("li");
          const label = document.createElement("label");
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = isChecked;
          cb.addEventListener("change", () => {
            state.checked[item] = cb.checked;
            savePkState();
            updatePkProgress();
          });

          const span = document.createElement("span");
          span.textContent = item;

          label.appendChild(cb);
          label.appendChild(span);
          li.appendChild(label);
          ul.appendChild(li);
        });

        card.appendChild(ul);
        pkGrid.appendChild(card);
      });

      updatePkProgress();
    }

    function updatePkProgress() {
      const checkboxes = pkGrid.querySelectorAll("input[type='checkbox']");
      const total = checkboxes.length;
      const done = Array.from(checkboxes).filter((c) => c.checked).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      document.getElementById("pkProgressText").textContent = `${done} of ${total} items packed (${pct}%)`;
      document.getElementById("pkProgressFill").style.width = `${pct}%`;
    }

    pkClimate.addEventListener("change", renderChecklist);
    pkStyle.addEventListener("change", renderChecklist);

    pkAddBtn.addEventListener("click", () => {
      const val = pkCustomItem.value.trim();
      if (!val) return;
      state.custom.push(val);
      pkCustomItem.value = "";
      savePkState();
      renderChecklist();
    });

    pkPrintBtn.addEventListener("click", () => window.print());
    pkResetBtn.addEventListener("click", () => {
      state = { checked: {}, custom: [] };
      savePkState();
      renderChecklist();
    });

    renderChecklist();
  }

  // 5. Wallet ICE Card Generator
  const iceName = document.getElementById("iceName");
  if (iceName) {
    const bindings = [
      ["iceName", "prevIceName", "Alex Morgan"],
      ["iceNationality", "prevIceNat", "Canadian"],
      ["iceBlood", "prevIceMed", "O+ / No known allergies"],
      ["iceContact1", "prevIceContact", "Jordan Morgan (Sibling)"],
      ["icePhone1", "prevIcePhone", "+1 416-555-0192"],
      ["iceInsurer", "prevIceInsurer", "Allianz Global Assistance"],
      ["icePolicy", "prevIcePolicy", "POL-884920 / +1 800-555-0144"]
    ];

    bindings.forEach(([inputId, prevId, fallback]) => {
      const inp = document.getElementById(inputId);
      const prev = document.getElementById(prevId);
      if (inp && prev) {
        inp.addEventListener("input", () => {
          prev.textContent = inp.value.trim() || fallback;
        });
      }
    });

    const icePrintBtn = document.getElementById("icePrintBtn");
    if (icePrintBtn) icePrintBtn.addEventListener("click", () => window.print());
  }

  // 6. Currency & Tipping Reference Card
  const fxLocalCode = document.getElementById("fxLocalCode");
  if (fxLocalCode) {
    const fxHomeCode = document.getElementById("fxHomeCode");
    const fxRate = document.getElementById("fxRate");
    const fxTipNote = document.getElementById("fxTipNote");
    const fxTableBody = document.getElementById("fxTableBody");

    function renderFxCard() {
      const loc = (fxLocalCode.value || "EUR").toUpperCase();
      const home = (fxHomeCode.value || "USD").toUpperCase();
      const rate = Math.max(0.00001, Number(fxRate.value) || 1);

      document.getElementById("fxCardTitle").textContent = `${loc} → ${home} Pocket Cheat Sheet`;
      document.getElementById("fxCardRateLabel").textContent = `1 ${loc} = ${rate} ${home}`;
      document.getElementById("fxThLocal").textContent = `Local (${loc})`;
      document.getElementById("fxThHome").textContent = `Home (${home})`;
      document.getElementById("fxThLocal2").textContent = `Local (${loc})`;
      document.getElementById("fxThHome2").textContent = `Home (${home})`;
      document.getElementById("fxCardTip").textContent = fxTipNote.value.trim() || "—";

      const leftAmounts = [1, 5, 10, 20, 50];
      const rightAmounts = [100, 150, 200, 500, 1000];
      fxTableBody.innerHTML = "";

      for (let i = 0; i < leftAmounts.length; i++) {
        const l1 = leftAmounts[i];
        const l2 = rightAmounts[i];
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${l1}</strong> ${loc}</td>
          <td>${(l1 * rate).toFixed(2)} ${home}</td>
          <td><strong>${l2}</strong> ${loc}</td>
          <td>${(l2 * rate).toFixed(2)} ${home}</td>
        `;
        fxTableBody.appendChild(tr);
      }
    }

    [fxLocalCode, fxHomeCode, fxRate, fxTipNote].forEach((el) => el.addEventListener("input", renderFxCard));

    document.querySelectorAll("[data-fx-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [loc, home, r, tip] = btn.dataset.fxPreset.split(",");
        fxLocalCode.value = loc;
        fxHomeCode.value = home;
        fxRate.value = r;
        fxTipNote.value = tip;
        renderFxCard();
      });
    });

    renderFxCard();
  }
});
