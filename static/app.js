(function () {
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

  // Copy email
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email");
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span style="font-size:11px;font-weight:600">Copied</span>';
        setTimeout(() => { copyBtn.innerHTML = orig; }, 1500);
      } catch (_) { }
    });
  }

  // Copy project command buttons
  document.querySelectorAll(".cmd-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.getAttribute("data-cmd"));
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = "Copy"; }, 1400);
      } catch (_) { }
    });
  });

  // View more highlights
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

  // Left-edge scroll-progress ruler with section labels & direct jump
  const ruler = document.getElementById("scrollRuler");
  const sections = [
    { id: "hero", label: "Intro" },
    { id: "experience", label: "Experience" },
    { id: "projects", label: "Projects" },
    { id: "highlights", label: "Highlights" },
    { id: "skills", label: "Skills" },
    { id: "reading", label: "Reading" },
    { id: "bookshelf", label: "Bookshelf" },
    { id: "achievements", label: "Achievements" },
  ];

  if (ruler) {
        const items = [];
        sections.forEach((sec, sIdx) => {
          // Major tick for section
          const item = document.createElement("div");
          item.className = "ruler-item is-major";
          item.setAttribute("data-target", sec.id);
          item.innerHTML = `<div class="ruler-tick"></div><span class="ruler-tooltip">${sec.label}</span>`;
          item.addEventListener("click", () => {
            items.forEach((el) => el.classList.remove("show-label"));
            item.classList.add("show-label");
            const target = document.getElementById(sec.id);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
            setTimeout(() => item.classList.remove("show-label"), 1600);
          });
      ruler.appendChild(item);
        items.push(item);

        // Minor tick between sections
        if (sIdx < sections.length - 1) {
          const minor = document.createElement("div");
          minor.className = "ruler-item";
          minor.innerHTML = `<div class="ruler-tick"></div><span class="ruler-tooltip">${sec.label}</span>`;
          minor.addEventListener("click", () => {
            const target = document.getElementById(sec.id);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          });
          ruler.appendChild(minor);
        }
      });

      const updateRuler = () => {
          const scrollPos = window.scrollY + window.innerHeight * 0.3;
          let activeId = sections[0].id;
          for (const sec of sections) {
            const el = document.getElementById(sec.id);
            if (el && el.offsetTop <= scrollPos) {
              activeId = sec.id;
            }
          }
          items.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("data-target") === activeId);
          });
        };

        window.addEventListener("scroll", updateRuler, { passive: true });
        updateRuler();
      }

      const rawData = JSON.parse(document.getElementById("portfolio-data").textContent);

      // Interactive 3D Bookshelf
      const books = rawData.bookshelf || [];
      let activeBookIdx = 0;
      let activePageIdx = 0;
      const spines = document.querySelectorAll(".book-spine");
      const openBookWrap = document.getElementById("openBookWrap");
      const openBook = document.getElementById("openBook");
      const rightPage = document.getElementById("bookRightPage");
      const putBackBtn = document.getElementById("putBookBackBtn");

      const turningLeaf = document.getElementById("turningLeaf");

      function renderBook(animateFlip = false) {
        if (!books.length) return;
        const b = books[activeBookIdx];
        const quotes = b.quotes || [];
        const quote = quotes[activePageIdx % quotes.length] || "";

        document.getElementById("bookTitle").textContent = b.title;
        document.getElementById("bookAuthor").textContent = b.author;
        document.getElementById("bookHeaderCaps").textContent = b.title;
        document.getElementById("bookPageNum").textContent = (activePageIdx % quotes.length) + 1;

        if (animateFlip && turningLeaf) {
          turningLeaf.classList.remove("is-turning");
          void turningLeaf.offsetWidth;
          turningLeaf.classList.add("is-turning");
          setTimeout(() => {
            document.getElementById("bookQuote").textContent = quote;
          }, 180);
        } else {
          document.getElementById("bookQuote").textContent = quote;
        }

        spines.forEach((s, idx) => s.classList.toggle("active", idx === activeBookIdx));
        if (openBookWrap) openBookWrap.classList.remove("is-closed");
      }

      spines.forEach((spine) => {
        spine.addEventListener("click", () => {
          activeBookIdx = Number(spine.getAttribute("data-book-idx"));
          activePageIdx = 0;
          renderBook(true);
        });
      });

      if (openBook) {
        openBook.addEventListener("click", () => {
          activePageIdx += 1;
          renderBook(true);
        });
      }

      if (putBackBtn) {
        putBackBtn.addEventListener("click", () => {
          spines.forEach((s) => s.classList.remove("active"));
          if (openBookWrap) openBookWrap.classList.add("is-closed");
        });
      }
      renderBook(false);

      // Case Study Modal
      const csModal = document.getElementById("caseStudyModal");
      const csTitle = document.getElementById("csTitle");
      const csBody = document.getElementById("csBody");
      const closeCsBtn = document.getElementById("closeCaseStudyBtn");

      document.querySelectorAll(".case-study-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-project-id");
          const proj = (rawData.projects || []).find((p) => p.id === id);
          if (!proj || !proj.case_study) return;
          csTitle.textContent = `${proj.name} — Case Study`;
          csBody.innerHTML = `
        <div class="cs-block"><h4>Problem</h4><p>${proj.case_study.problem}</p></div>
        <div class="cs-block"><h4>Architecture</h4><p>${proj.case_study.architecture}</p></div>
        <div class="cs-block"><h4>Measured Impact</h4><p>${proj.case_study.impact}</p></div>
      `;
          csModal.classList.remove("is-hidden");
        });
      });

      if (closeCsBtn) closeCsBtn.addEventListener("click", () => csModal.classList.add("is-hidden"));
      if (csModal) {
        csModal.addEventListener("click", (e) => {
          if (e.target === csModal) csModal.classList.add("is-hidden");
        });
      }

      // Command Palette Search
      const modal = document.getElementById("searchModal");
      const openBtn = document.getElementById("openSearchBtn");
      const closeBtn = document.getElementById("closeSearchBtn");
      const input = document.getElementById("searchInput");
      const resultsEl = document.getElementById("searchResults");

      const index = [];
      rawData.experience.forEach((e) =>
        index.push({ type: "Experience", title: `${e.role} at ${e.company}`, desc: e.summary, href: "#experience" })
      );
      (rawData.projects || []).forEach((p) =>
        index.push({ type: "Project", title: p.name, desc: `${p.subtitle} — ${p.metric_line}`, href: "#projects" })
      );
      rawData.highlights.forEach((h) =>
        index.push({ type: "Highlight", title: h.title, desc: `${h.metric_after} — ${h.summary}`, href: "#highlights" })
      );
      rawData.skills.forEach((s) =>
        index.push({ type: "Skills", title: s.category, desc: s.items.map((i) => i.name).join(", "), href: "#skills" })
      );
      rawData.reading.forEach((r) =>
        index.push({ type: "Paper", title: r.title, desc: `${r.authors} (${r.year}) — ${r.note}`, href: "#reading" })
      );
      rawData.bookshelf.forEach((b) =>
        index.push({ type: "Book", title: b.title, desc: `${b.author}`, href: "#bookshelf" })
      );
      rawData.achievements.forEach((a) =>
        index.push({ type: "Achievement", title: `${a.title} (${a.event})`, desc: a.detail, href: "#achievements" })
      );

      function renderResults(q) {
        const query = q.trim().toLowerCase();
        const matches = query
          ? index.filter((item) =>
            item.title.toLowerCase().includes(query) ||
            item.desc.toLowerCase().includes(query) ||
            item.type.toLowerCase().includes(query)
          )
          : index.slice(0, 6);

        if (!matches.length) {
          resultsEl.innerHTML = '<div class="search-result-item"><div class="sr-desc">No matches found.</div></div>';
          return;
        }

        resultsEl.innerHTML = matches.slice(0, 8).map((m) => `
      <a href="${m.href}" class="search-result-item">
        <div class="sr-meta">${m.type}</div>
        <div class="sr-title">${m.title}</div>
        <div class="sr-desc">${m.desc}</div>
      </a>`).join("");

        resultsEl.querySelectorAll(".search-result-item").forEach((el) => {
          el.addEventListener("click", () => modal.classList.add("is-hidden"));
        });
      }

      function openModal() {
        modal.classList.remove("is-hidden");
        input.value = "";
        renderResults("");
        setTimeout(() => input.focus(), 20);
      }

      if (openBtn) openBtn.addEventListener("click", openModal);
      if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.add("is-hidden"));
      if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("is-hidden"); });
      if (input) input.addEventListener("input", () => renderResults(input.value));

      document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          openModal();
        } else if (e.key === "Escape") {
          modal.classList.add("is-hidden");
          if (csModal) csModal.classList.add("is-hidden");
        }
      });
    }) ();
