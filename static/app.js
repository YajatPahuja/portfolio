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
    { id: "achievements", label: "Achievements" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "bookshelf", label: "Bookshelf" },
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
      (function initBookshelf() {
        const books = rawData.bookshelf || [];
        const stage = document.querySelector(".bookshelf-stage");
        if (!books.length || !stage) return;

        const $ = (id) => document.getElementById(id);
        const spines = stage.querySelectorAll(".spines-row .book-spine");
        const slot = $("bookSlot");
        const book = $("book3d");
        const cover = $("bookCover");
        const leaf = $("turningLeaf");
        const fans = book.querySelectorAll(".fan");
        const rightPage = book.querySelector(".page-right");
        const putBack = $("putBookBackBtn");
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

        let current = null; // index of the book that is off the shelf
        let page = 0;
        let busy = false;
        let size = null;

        const ms = (n) => (calm.matches ? 1 : n);

        // Animate, then keep the final frame as an inline style.
        async function play(el, frames, options) {
          const anim = el.animate(frames, { fill: "both", ...options, duration: ms(options.duration), delay: ms(options.delay || 0) });
          await anim.finished;
          Object.assign(el.style, { transform: frames[frames.length - 1].transform });
          anim.cancel();
        }

        // Where the book is, relative to its resting spot in the slot.
        const pose = (x, y, z, lean, turn, scale) =>
          `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${lean}deg) scale3d(${scale}, ${scale}, ${scale}) rotateY(${turn}deg)`;

        function layout(spine) {
          const area = slot.getBoundingClientRect();
          const base = stage.getBoundingClientRect();
          const w = Math.floor(Math.min(area.width / 2 - 6, 260));
          const h = Math.min(area.height - 16, Math.round(w * 1.5));
          const scale = spine.offsetHeight / h;
          const t = spine.offsetWidth / scale;
          const left = area.left - base.left + (area.width - w) / 2;
          const top = area.top - base.top + (area.height - h) / 2;
          book.style.cssText += `;left:${left}px;top:${top}px;--w:${w}px;--h:${h}px;--t:${t}px;--k:${1 / scale}`;

          const r = spine.getBoundingClientRect();
          const x = r.left + r.width / 2 - base.left - (left + w / 2);
          const y = r.top + r.height / 2 - base.top - (top + h / 2);
          const lean = spine.classList.contains("leaning") ? -9 : 0;
          size = { w, t, x, y, lean, scale };
        }

        const onShelf = () => pose(size.x, size.y, (-size.w / 2) * size.scale, size.lean, 90, size.scale);
        const midAir = () => pose(size.x * 0.45, size.y - 70, 60, size.lean / 3, 55, (size.scale + 1) / 2);
        const facing = () => pose(0, 0, -size.t / 2, 0, 0, 1);
        const opened = () => pose(size.w / 2, 0, -size.t / 2, 0, 0, 1);

        function fill(i) {
          const b = books[i];
          book.style.setProperty("--spine-bg", b.color);
          book.style.setProperty("--spine-band", b.band);
          book.style.setProperty("--spine-text", b.text_color);
          $("flySpineTitle").textContent = b.spine_title;
          $("flySpineAuthor").textContent = b.spine_author;
          $("coverTitle").textContent = $("bookTitle").textContent = $("bookHeaderCaps").textContent = b.title;
          $("coverAuthor").textContent = $("bookAuthor").textContent = b.author;
          page = 0;
          showQuote();
        }

        function showQuote() {
          const quotes = books[current ?? 0].quotes || [];
          const n = quotes.length ? page % quotes.length : 0;
          $("bookQuote").textContent = quotes[n] || "";
          $("bookPageNum").textContent = n + 1;
        }

        const swing = (from, to) => [{ transform: `translateZ(var(--hinge)) rotateY(${from}deg)` }, { transform: `translateZ(var(--hinge)) rotateY(${to}deg)` }];

        async function takeOut(i) {
          const spine = spines[i];
          spine.classList.add("out"); // lifted and invisible: the 3D copy takes over
          current = i;
          fill(i);
          $("slotHint").hidden = true;
          book.hidden = false;
          book.tabIndex = -1;
          layout(spine);
          fans.forEach((f) => (f.style.visibility = "hidden"));
          cover.style.transform = "";
          rightPage.style.visibility = "hidden"; // stops it bleeding through the cover in flight

          // 1. fly off the shelf, turning from spine to front cover
          await play(book, [{ transform: onShelf() }, { transform: midAir(), offset: 0.45 }, { transform: facing() }],
            { duration: 1100, easing: "cubic-bezier(0.45, 0, 0.2, 1)" });

          // 2. open the cover, let a couple of pages fan, slide to center the spread
          rightPage.style.visibility = "";
          fans.forEach((f) => (f.style.visibility = "visible"));
          const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
          await Promise.all([
            play(book, [{ transform: facing() }, { transform: opened() }], { duration: 850, easing: ease }),
            play(cover, swing(0, -180), { duration: 850, easing: ease }),
            ...[...fans].map((f, n) => play(f, swing(0, -180), { duration: 600, delay: 160 + n * 130, easing: ease })),
          ]);
          fans.forEach((f) => (f.style.visibility = "hidden"));
          book.tabIndex = 0;
          putBack.hidden = false;
        }

        async function returnBook() {
          if (current === null) return;
          const spine = spines[current];
          putBack.hidden = true;
          layout(spine);
          const ease = "cubic-bezier(0.45, 0, 0.2, 1)";
          await Promise.all([
            play(book, [{ transform: opened() }, { transform: facing() }], { duration: 550, easing: ease }),
            play(cover, swing(-180, 0), { duration: 550, easing: ease }),
          ]);
          rightPage.style.visibility = "hidden";
          await play(book, [{ transform: facing() }, { transform: midAir(), offset: 0.55 }, { transform: onShelf() }],
            { duration: 800, easing: ease });
          book.hidden = true;
          spine.classList.remove("out");
          $("slotHint").hidden = false;
          current = null;
        }

        async function turnPage() {
          if (current === null) return;
          leaf.querySelector(".leaf-front").innerHTML = book.querySelector(".page-right").innerHTML.replace(/ id="[^"]*"| aria-live="[^"]*"/g, "");
          leaf.style.visibility = "visible";
          page += 1;
          showQuote(); // the next quote is revealed under the lifting leaf
          await play(leaf, swing(0, -180), { duration: 700, easing: "cubic-bezier(0.45, 0.05, 0.35, 1)" });
          leaf.style.visibility = "";
          leaf.style.transform = "";
        }

        // One animation at a time, so fast clicks can't tangle the book.
        async function run(task) {
          if (busy) return;
          busy = true;
          try { await task(); } finally { busy = false; }
        }

        spines.forEach((spine, i) => spine.addEventListener("click", () => run(async () => {
          if (current === i) return returnBook();
          await returnBook();
          await takeOut(i);
        })));
        book.addEventListener("click", () => run(turnPage));
        book.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(turnPage); }
        });
        putBack.addEventListener("click", () => run(returnBook));
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") run(returnBook); });

        window.addEventListener("resize", () => {
          if (current === null || busy) return;
          layout(spines[current]);
          book.style.transform = opened();
        });
      })();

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
        index.push({ type: "Experience", title: `${e.role} at ${e.company}`, desc: e.location, href: "#experience" })
      );
      (rawData.projects || []).forEach((p) =>
        index.push({ type: "Project", title: p.name, desc: `${p.subtitle} — ${p.metric_line}`, href: "#projects" })
      );
      rawData.skills.forEach((s) =>
        index.push({ type: "Skills", title: s.category, desc: s.items.map((i) => i.name).join(", "), href: "#skills" })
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

// Hero mascot: types the intro once, then each click shows the next line
(function () {
  const mascot = document.getElementById("mascot");
  if (!mascot) return;
  const text = mascot.querySelector(".mascot-text");
  const lines = JSON.parse(mascot.dataset.lines);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0;
  let timer;

  function say(line, wait) {
    clearTimeout(timer);
    const show = () => {
      text.textContent = line;
      mascot.classList.remove("is-typing");
    };
    if (calm.matches) return show();
    mascot.classList.add("is-typing");
    timer = setTimeout(show, wait);
  }

  say(lines[0], 1600);
  mascot.addEventListener("click", () => {
    index = (index + 1) % lines.length;
    say(lines[index], 450);
  });
})();
