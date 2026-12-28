(function () {
  // 1. Theme toggle
  const html = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
  html.setAttribute("data-theme", savedTheme);

  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
    });
  }

  // 2. Copy email
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email");
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span style="font-size:11px;font-weight:600">Copied</span>';
        setTimeout(() => {
          copyBtn.innerHTML = orig;
        }, 1500);
      } catch (_) {}
    });
  }

  // 3. View more highlights
  const toggleBtn = document.getElementById("toggleHighlightsBtn");
  if (toggleBtn) {
    let expanded = false;
    const extraCount = toggleBtn.getAttribute("data-count");
    toggleBtn.addEventListener("click", () => {
      expanded = !expanded;
      document.querySelectorAll(".extra-highlight").forEach((el) => {
        el.classList.toggle("is-hidden", !expanded);
      });
      toggleBtn.textContent = expanded ? "Show less" : `View ${extraCount} more`;
    });
  }

  // 4. Left-edge scroll-progress ruler
  const ruler = document.getElementById("scrollRuler");
  const tickCount = 15;
  if (ruler) {
    for (let i = 0; i < tickCount; i++) {
      const tick = document.createElement("div");
      tick.className = "ruler-tick";
      tick.addEventListener("click", () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: (i / (tickCount - 1)) * docH, behavior: "smooth" });
      });
      ruler.appendChild(tick);
    }

    const updateRuler = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      const activeIdx = Math.round(ratio * (tickCount - 1));
      const ticks = ruler.querySelectorAll(".ruler-tick");
      ticks.forEach((t, idx) => t.classList.toggle("active", idx === activeIdx));
    };

    window.addEventListener("scroll", updateRuler, { passive: true });
    updateRuler();
  }

  // 5. Command-palette search (Cmd/Ctrl+K)
  const modal = document.getElementById("searchModal");
  const openBtn = document.getElementById("openSearchBtn");
  const closeBtn = document.getElementById("closeSearchBtn");
  const input = document.getElementById("searchInput");
  const resultsEl = document.getElementById("searchResults");
  const rawData = JSON.parse(document.getElementById("portfolio-data").textContent);

  const index = [];
  rawData.experience.forEach((e) =>
    index.push({ type: "Experience", title: `${e.role} at ${e.company}`, desc: e.summary, href: "#experience" })
  );
  rawData.highlights.forEach((h) =>
    index.push({ type: "Highlight", title: h.title, desc: `${h.metric_after} — ${h.summary}`, href: "#highlights" })
  );
  rawData.skills.forEach((s) =>
    index.push({
      type: "Skills",
      title: s.category,
      desc: s.items.map((i) => i.name).join(", "),
      href: "#skills",
    })
  );
  rawData.reading.forEach((r) =>
    index.push({ type: "Paper", title: r.title, desc: `${r.authors} (${r.year}) — ${r.note}`, href: "#reading" })
  );
  rawData.bookshelf.forEach((b) =>
    index.push({ type: "Book", title: b.title, desc: `${b.author} — ${b.note}`, href: "#bookshelf" })
  );
  rawData.achievements.forEach((a) =>
    index.push({ type: "Achievement", title: `${a.title} (${a.event})`, desc: a.detail, href: "#achievements" })
  );

  function renderResults(q) {
    const query = q.trim().toLowerCase();
    const matches = query
      ? index.filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.desc.toLowerCase().includes(query) ||
            item.type.toLowerCase().includes(query)
        )
      : index.slice(0, 6);

    if (!matches.length) {
      resultsEl.innerHTML = '<div class="search-result-item"><div class="sr-desc">No matches found.</div></div>';
      return;
    }

    resultsEl.innerHTML = matches
      .slice(0, 8)
      .map(
        (m) => `
        <a href="${m.href}" class="search-result-item">
          <div class="sr-meta">${m.type}</div>
          <div class="sr-title">${m.title}</div>
          <div class="sr-desc">${m.desc}</div>
        </a>`
      )
      .join("");

    resultsEl.querySelectorAll(".search-result-item").forEach((el) => {
      el.addEventListener("click", () => closeModal());
    });
  }

  function openModal() {
    modal.classList.remove("is-hidden");
    input.value = "";
    renderResults("");
    setTimeout(() => input.focus(), 20);
  }

  function closeModal() {
    modal.classList.add("is-hidden");
  }

  if (openBtn) openBtn.addEventListener("click", openModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  if (input) {
    input.addEventListener("input", () => renderResults(input.value));
  }
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openModal();
    } else if (e.key === "Escape" && !modal.classList.contains("is-hidden")) {
      closeModal();
    }
  });
})();
