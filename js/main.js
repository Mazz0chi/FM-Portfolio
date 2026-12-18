/* Franco Mazzochi, portfolio interactions.
   Vanilla JS, no build step. Data comes from js/projects.js. */
(() => {
  const LANG = document.documentElement.lang === "es" ? "es" : "en";
  const T = {
    en: { web: "Website", ux: "UX/UI", brand: "Brand & graphics", year: "Year", role: "Role", type: "Type", built: "Built with", copied: "Email copied", preview: "preview", projects: "projects", gs: "With GO Smartex", fl: "Freelance", code: "HTML & CSS", more: (n) => `View all ${n} projects`, less: "Show fewer", swipe: "Swipe or use ← → to see another project", swipeTouch: "Swipe to change project" },
    es: { web: "Sitio web", ux: "UX/UI", brand: "Marca y gráfica", year: "Año", role: "Rol", type: "Tipo", built: "Hecho con", copied: "Email copiado", preview: "vista previa", projects: "proyectos", gs: "Con GO Smartex", fl: "Freelance", code: "HTML y CSS", more: (n) => `Ver los ${n} proyectos`, less: "Ver menos", swipe: "Deslizá o usá ← → para ver otro proyecto", swipeTouch: "Deslizá para cambiar de proyecto" }
  }[LANG];

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = matchMedia("(min-width: 901px)");
  const pick = (v) => (v && typeof v === "object" ? v[LANG] : v);
  const IMG = (name) => `assets/images/work/${name}.webp`;

  /* ---------------- anchor links ----------------
     Native scrolling only: a smooth-scroll library adds input lag on trackpads.
     The offset under the fixed nav comes from scroll-padding-top in the CSS. */
  const scrollToEl = (el) => {
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    // images that load during the trip can push the target down; land precisely once it settles
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const settle = () => {
      const off = el.getBoundingClientRect().top - (el.id === "hero" ? 0 : pad);
      if (Math.abs(off) > 4 && scrollY + off >= 0 && scrollY < document.documentElement.scrollHeight - innerHeight - 2) {
        el.scrollIntoView({ behavior: "auto" });
      }
    };
    if ("onscrollend" in window) addEventListener("scrollend", settle, { once: true });
    else setTimeout(settle, 1200);
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    closeSheet();
    scrollToEl(el);
  });

  // keep the section when switching language
  $$("[data-lang-link]").forEach((a) => a.addEventListener("click", () => {
    const id = navCurrent;
    if (id) a.href = a.getAttribute("href").split("#")[0] + "#" + id;
  }));

  /* ---------------- nav: active pill + mobile sheet ---------------- */
  const navLinks = $$(".nav__links a");
  const pill = $(".nav__pill");
  let navCurrent = "";
  const movePill = (link) => {
    navLinks.forEach((a) => a.classList.toggle("is-active", a === link));
    if (!link) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = link.offsetWidth + "px";
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  // sections without their own link light up the closest one
  const linkFor = { videos: "projects", toolkit: "experience" };
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navCurrent = en.target.id;
      const target = "#" + (linkFor[navCurrent] || navCurrent);
      movePill(navLinks.find((a) => a.getAttribute("href") === target) || null);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["hero", "projects", "videos", "about", "experience", "toolkit", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionIO.observe(el);
  });

  // Scroll progress bar, driven from JS in every browser: Firefox and Zen don't support
  // CSS scroll-driven animations yet, and Safari's implementation advanced unevenly.
  const progress = $(".nav__progress");
  if (progress) {
    let queued = false;
    const paint = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    paint();
  }

  const sheet = $("#sheet"), menuBtn = $("#menuBtn");
  function closeSheet() {
    sheet.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = '<i class="ph ph-list"></i>';
  }
  // the sheet covers the page: don't let the page scroll underneath it
  ["wheel", "touchmove"].forEach((t) => sheet.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  menuBtn.addEventListener("click", () => {
    const open = !sheet.classList.contains("is-open");
    if (!open) return closeSheet();
    sheet.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.innerHTML = '<i class="ph ph-x"></i>';
  });

  /* ---------------- buttons: fill grows from the cursor side ---------------- */
  document.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".btn");
    if (!b || b.contains(e.relatedTarget)) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", e.clientX - r.left + "px");
    b.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* ---------------- logo marquee ----------------
     Each track slides by its own width, so the row needs at least one full copy beyond the
     viewport to loop without a gap. Clone the track until that's true. */
  const marquee = $(".marquee");
  if (marquee) {
    const base = $(".marquee__track", marquee);
    const fill = () => {
      const tracks = $$(".marquee__track", marquee);
      let width = tracks.length * base.scrollWidth;
      while (width < marquee.clientWidth + base.scrollWidth) {
        const copy = base.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        $$("a", copy).forEach((a) => a.setAttribute("tabindex", "-1"));
        marquee.appendChild(copy);
        width += base.scrollWidth;
      }
    };
    // logo widths are only known once the images load
    const imgs = $$("img", base);
    Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))).then(fill);
    addEventListener("resize", fill);
  }

  /* ---------------- reveal on scroll ---------------- */
  const revealIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  const watchReveal = (root = document) => $$(".rv:not(.in)", root).forEach((el) => revealIO.observe(el));

  /* ---------------- work grid ---------------- */
  const projects = window.PROJECTS || [];
  const grid = $("#grid");
  const chips = $$(".chip");
  let filter = "all";
  let visible = projects;

  chips.forEach((c) => {
    const f = c.dataset.filter;
    $("sup", c).textContent = f === "all" ? projects.length : projects.filter((p) => p.cat === f).length;
  });

  // What each project was built with: brand icon + label.
  const STACK = {
    claude: { icon: "claude", label: "Claude" },
    "claude-chrome": { icon: "claude", label: "Claude for Chrome" },
    wordpress: { icon: "wordpress", label: "WordPress" },
    hubspot: { icon: "hubspot", label: "HubSpot" },
    figma: { icon: "figma", label: "Figma" },
    code: { icon: "html5", label: T.code }
  };
  const stackChips = (p) =>
    (p.stack || []).map((k) => `<span class="chip-s"><img src="assets/icons/${STACK[k].icon}.svg" alt="" width="14" height="14">${STACK[k].label}</span>`).join("") +
    (p.gs ? `<span class="chip-s chip-s--gs">${T.gs}</span>` : "") +
    (p.fl ? `<span class="chip-s chip-s--fl"><i class="ph ph-briefcase"></i>${T.fl}</span>` : "");

  // Rows alternate two and three cards. Every card in a row has the same width, so the
  // screenshots keep their real proportions. A lone card at the end joins the row before it
  // instead of stretching to full width.
  function spans(n) {
    const rows = [];
    let left = n, r = 0;
    while (left > 0) {
      const size = Math.min(r++ % 2 ? 3 : 2, left);
      rows.push(size);
      left -= size;
    }
    if (rows.length > 1 && rows[rows.length - 1] === 1) { rows.pop(); rows[rows.length - 1] += 1; }
    return rows.flatMap((k) => Array(k).fill(12 / k));
  }

  function cardHTML(p, span) {
    const size = span >= 6 ? " card--lg" : span <= 3 ? " card--sm" : "";
    return `<article class="card${size}" style="--span:${span};--vt:card-${p.slug}">
      <button class="card__btn" data-slug="${p.slug}" aria-haspopup="dialog">
        <div class="card__media">
          <img src="${IMG(p.img)}" alt="${pick(p.title)} ${T.preview}" loading="lazy" decoding="async">
          <span class="card__go" aria-hidden="true"><i class="ph ph-arrow-up-right"></i></span>
        </div>
        <div class="card__meta">
          <h3 class="card__title">${pick(p.title)}</h3>
          <span class="card__year mono">${p.year}</span>
        </div>
        <div class="card__chips">${stackChips(p) || `<span class="chip-s">${pick(p.role)}</span>`}</div>
      </button>
    </article>`;
  }

  // On phones the grid starts with 8 projects and a button reveals the rest.
  const MORE_AT = 8;
  const moreWrap = document.createElement("div");
  moreWrap.className = "more-wrap";
  moreWrap.innerHTML = '<button class="btn btn--ghost more" type="button" aria-controls="grid" aria-expanded="false"></button>';
  grid.after(moreWrap);
  const moreBtn = $(".more", moreWrap);
  const syncMore = () => {
    const open = grid.classList.contains("is-open");
    moreBtn.hidden = visible.length <= MORE_AT;
    moreBtn.textContent = open ? T.less : T.more(visible.length);
    moreBtn.setAttribute("aria-expanded", String(open));
  };
  moreBtn.addEventListener("click", () => {
    const open = grid.classList.toggle("is-open");
    syncMore();
    if (!open) scrollToEl(document.getElementById("projects"));
  });

  function renderGrid(first = false) {
    visible = filter === "all" ? projects : projects.filter((p) => p.cat === filter);
    grid.classList.remove("is-open");
    const s = spans(visible.length);
    grid.innerHTML = visible.map((p, i) => cardHTML(p, s[i])).join("");
    $$(".card", grid).forEach((c, i) => {
      if (first) { c.classList.add("rv"); c.style.setProperty("--d", i % 3); }
    });
    if (first) watchReveal(grid);
    syncMore();
  }
  renderGrid(true);

  chips.forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.filter === filter) return;
    filter = c.dataset.filter;
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    if (document.startViewTransition && !reduced) document.startViewTransition(() => renderGrid());
    else renderGrid();
  }));

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".card__btn");
    if (b) openProject(b.dataset.slug, b.querySelector(".card__media"));
  });

  /* ---------------- project dialog ---------------- */
  const dlg = $("#dlg"), dlgContent = $("#dlgContent"), dlgCount = $("#dlgCount");
  let current = -1;

  function fillDialog(p, dir = 0) {
    const links = p.links.map((l, i) => `<a class="btn ${i ? "btn--ghost" : "btn--accent"}" href="${pick(l.url)}" target="_blank" rel="noopener">${pick(l.label)}${i ? "" : ' <i class="ph ph-arrow-up-right"></i>'}</a>`).join("");
    const imgs = [p.img, ...(p.gallery || [])].map((n) => `<div class="dlg__media"><img src="${IMG(n)}" alt="${pick(p.title)} ${T.preview}"></div>`).join("");
    dlgContent.innerHTML = `
      <div class="dlg__gallery">${imgs}</div>
      <div class="dlg__side">
      <h2 class="dlg__title" id="dlgTitle">${pick(p.title)}</h2>
      <dl class="dlg__info">
        <div><dt>${T.year}</dt><dd>${p.year}</dd></div>
        <div><dt>${T.role}</dt><dd>${pick(p.role)}</dd></div>
        <div><dt>${T.type}</dt><dd>${T[p.cat]}</dd></div>
      </dl>
      <p class="dlg__desc">${pick(p.desc)}</p>
      ${stackChips(p) ? `<div class="card__chips dlg__chips" aria-label="${T.built}">${stackChips(p)}</div>` : ""}
      <div class="tags dlg__tags">${pick(p.tags).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <div class="dlg__links">${links}</div>
      </div>`;
    dlgCount.textContent = `${String(current + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
    if (dir) {
      dlgContent.style.setProperty("--dir", dir > 0 ? "28px" : "-28px");
      dlgContent.classList.remove("is-swapping");
      void dlgContent.offsetWidth;
      dlgContent.classList.add("is-swapping");
    }
    $(".dlg__body").scrollTop = 0;
  }

  const panel = $(".dlg__panel"), scrim = $(".dlg__scrim");
  const EASE_OUT = "cubic-bezier(.16, 1, .3, 1)", EASE_IN = "cubic-bezier(.7, 0, .84, 0)";
  const sheetMode = () => matchMedia("(max-width: 760px)").matches;
  let closing = false;

  // Desktop: the window grows out of the card that was clicked. Mobile: it slides up as a sheet.
  function panelFrames(origin) {
    if (sheetMode()) return [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }];
    const pr = panel.getBoundingClientRect();
    panel.style.transformOrigin = origin
      ? `${origin.left + origin.width / 2 - pr.left}px ${origin.top + origin.height / 2 - pr.top}px`
      : "50% 50%";
    return [{ transform: "scale(.55)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }];
  }

  function openProject(slug, originEl) {
    current = visible.findIndex((p) => p.slug === slug);
    if (current < 0) { filter = "all"; visible = projects; current = projects.findIndex((p) => p.slug === slug); }
    if (current < 0) return;
    fillDialog(visible[current]);
    closing = false;
    panel.getAnimations().forEach((a) => a.cancel());
    dlg.showModal();
    $(".dlg__body").focus({ preventScroll: true }); // keyboard scrolling works, nothing moves
    showHint();
    history.replaceState(null, "", `?p=${slug}${location.hash}`);
    if (reduced) return;
    const origin = originEl ? originEl.getBoundingClientRect() : null;
    panel.animate(panelFrames(origin), { duration: sheetMode() ? 520 : 620, easing: EASE_OUT });
    scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
    lastOrigin = originEl || null;
  }
  let lastOrigin = null;
  function closeProject() {
    if (!dlg.open || closing) return;
    closing = true;
    hideHint();
    clearDrag();
    history.replaceState(null, "", location.pathname + location.hash);
    if (reduced) { dlg.close(); return; }
    // shrink back toward the card of the project currently shown (if it is on screen)
    const card = grid.querySelector(`[data-slug="${visible[current].slug}"]`) || lastOrigin;
    const r = card && card.getBoundingClientRect();
    const onScreen = r && r.bottom > 0 && r.top < innerHeight;
    const frames = panelFrames(onScreen ? r : null).reverse();
    const anim = panel.animate(frames, { duration: sheetMode() ? 380 : 420, easing: EASE_IN, fill: "forwards" });
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: "ease-in", fill: "forwards" });
    anim.finished.then(() => {
      dlg.close();
      panel.getAnimations().forEach((a) => a.cancel());
      scrim.getAnimations().forEach((a) => a.cancel());
      closing = false;
    }).catch(() => {});
  }
  function step(dir, animate = true) {
    current = (current + dir + visible.length) % visible.length;
    fillDialog(visible[current], animate ? dir : 0);
    history.replaceState(null, "", `?p=${visible[current].slug}${location.hash}`);
  }
  dlg.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeProject();
    const s = e.target.closest("[data-step]");
    if (s) step(+s.dataset.step);
  });
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeProject(); });
  // Keep the page behind the open window still: wheel and touch only scroll the window's
  // own content, and only while it actually has room to move in that direction.
  const dlgBody = $(".dlg__body");
  const blocks = (target, dy) => {
    if (!dlgBody.contains(target)) return true;
    const max = dlgBody.scrollHeight - dlgBody.clientHeight;
    if (max <= 0) return true;
    return (dy < 0 && dlgBody.scrollTop <= 0) || (dy > 0 && dlgBody.scrollTop >= max - 1);
  };
  dlg.addEventListener("wheel", (e) => { if (blocks(e.target, e.deltaY)) e.preventDefault(); }, { passive: false });
  const KEY_DIR = { ArrowDown: 1, PageDown: 1, " ": 1, End: 1, ArrowUp: -1, PageUp: -1, Home: -1 };
  dlg.addEventListener("keydown", (e) => {
    const dy = KEY_DIR[e.key];
    if (dy && !/^(INPUT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName) && blocks(dlgBody, dy * (e.shiftKey && e.key === " " ? -1 : 1))) e.preventDefault();
  });
  let touchY = 0;
  dlg.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener("touchmove", (e) => {
    const y = e.touches[0].clientY;
    if (blocks(e.target, touchY - y)) e.preventDefault();
    touchY = y;
  }, { passive: false });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  // Sideways gestures change project, with the content held by the fingers: it follows a
  // two-finger trackpad swipe (horizontal wheel) or a finger on a touch screen, and on
  // release it either turns to the next project or settles back. Fingers moving left = next.
  // The swAxis is decided once per gesture, so the slight vertical drift of a real swipe
  // does not break it, and vertical scrolling inside the window keeps working.
  let swX = 0, swHeld = false, swBusy = false;
  const swW = () => dlgContent.offsetWidth || 800;
  const swFade = (x) => 1 - Math.min(Math.abs(x) / swW(), 1) * 0.6;
  function swDrag(x) {
    if (!swHeld) { swHeld = true; dlgContent.classList.remove("is-swapping"); dlgContent.getAnimations().forEach((an) => an.cancel()); hideHint(); }
    swX = x;
    dlgContent.style.transform = `translateX(${x}px)`;
    dlgContent.style.opacity = swFade(x);
  }
  function clearDrag() {
    dlgContent.style.transform = ""; dlgContent.style.opacity = "";
    swHeld = false; swX = 0;
  }
  function swBack() {
    const x = swX; clearDrag();
    if (!x || reduced) return;
    dlgContent.animate([{ transform: `translateX(${x}px)`, opacity: swFade(x) }, { transform: "none", opacity: 1 }],
      { duration: 480, easing: EASE_OUT });
  }
  function swTurn(dir) {
    const x = swX; clearDrag();
    if (reduced) { step(dir, false); return; }
    swBusy = true;
    const w = swW();
    const out = dlgContent.animate(
      [{ transform: `translateX(${x}px)`, opacity: swFade(x) }, { transform: `translateX(${-dir * w * 0.3}px)`, opacity: 0 }],
      { duration: 260, easing: "cubic-bezier(.4, 0, .9, .6)", fill: "forwards" });
    out.finished.then(() => {
      step(dir, false);
      out.cancel();
      dlgContent.animate([{ transform: `translateX(${dir * w * 0.22}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 700, easing: EASE_OUT });
      swBusy = false;
    }).catch(() => { swBusy = false; });
  }

  // Trackpad. Wheel events come in a stream while the fingers move and keep coming from
  // inertia after they lift; a short silence marks the end of the gesture.
  let swAxis = null, swSX = 0, swSY = 0, swDone = false, swEnd = 0;
  dlg.addEventListener("wheel", (e) => {
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const dx = e.deltaX * k, dy = e.deltaY * k;
    clearTimeout(swEnd);
    swEnd = setTimeout(() => {
      if (swHeld && !swDone) Math.abs(swX) > 70 ? swTurn(swX < 0 ? 1 : -1) : swBack();
      swAxis = null; swSX = swSY = 0; swDone = false;
    }, 140);
    if (!swAxis) {
      swSX += Math.abs(dx); swSY += Math.abs(dy);
      if (swSX + swSY < 8) { if (swSX > swSY) e.preventDefault(); return; }
      swAxis = swSX > swSY ? "x" : "y";
    }
    if (swAxis !== "x") return;
    e.preventDefault(); // also stops the browser's swipe-to-go-back
    if (swDone || swBusy) return; // one gesture turns one project; inertia is ignored
    swDrag(swX - dx);
    if (Math.abs(swX) > Math.min(220, swW() * 0.22)) { swDone = true; swTurn(swX < 0 ? 1 : -1); }
  }, { passive: false });

  // Touch.
  let swTX = 0, swTY = 0, swT0 = 0, swTAxis = null;
  dlg.addEventListener("touchstart", (e) => {
    swTAxis = null;
    if (e.touches.length !== 1 || swBusy) { swT0 = 0; return; }
    swTX = e.touches[0].clientX; swTY = e.touches[0].clientY; swT0 = performance.now();
  }, { passive: true });
  dlg.addEventListener("touchmove", (e) => {
    if (!swT0) return;
    const dx = e.touches[0].clientX - swTX, dy = e.touches[0].clientY - swTY;
    if (!swTAxis) {
      if (Math.abs(dx) + Math.abs(dy) < 10) return;
      swTAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (swTAxis === "x") swDrag(dx);
  }, { passive: true });
  const swTouchEnd = () => {
    if (swT0 && swTAxis === "x" && swHeld) {
      const speed = Math.abs(swX) / Math.max(performance.now() - swT0, 1);
      Math.abs(swX) > 80 || (Math.abs(swX) > 30 && speed > 0.45) ? swTurn(swX < 0 ? 1 : -1) : swBack();
    }
    swT0 = 0; swTAxis = null;
  };
  dlg.addEventListener("touchend", swTouchEnd, { passive: true });
  dlg.addEventListener("touchcancel", () => { if (swHeld) swBack(); swT0 = 0; swTAxis = null; }, { passive: true });

  // A one-time hint about the gesture, in the top bar next to the arrows it explains:
  // the first time a project opens in this visit.
  const hint = document.createElement("div");
  hint.className = "dlg__hint";
  hint.setAttribute("aria-hidden", "true");
  hint.innerHTML = `<i class="ph ph-hand-swipe-left"></i><span>${matchMedia("(hover: none)").matches ? T.swipeTouch : T.swipe}</span>`;
  $(".dlg__bar").appendChild(hint);
  let hintTimer = 0;
  function hideHint() { clearTimeout(hintTimer); hint.classList.remove("is-on"); }
  function showHint() {
    let seen = false;
    try { seen = sessionStorage.getItem("swipeHint") === "1"; sessionStorage.setItem("swipeHint", "1"); } catch (_) {}
    if (seen || visible.length < 2) return;
    hintTimer = setTimeout(() => {
      hint.classList.add("is-on");
      hintTimer = setTimeout(hideHint, 4200);
    }, 700);
  }
  const deep = new URLSearchParams(location.search).get("p");
  if (deep) openProject(deep);

  /* ---------------- video rail ---------------- */
  const rail = $("#rail");
  rail.innerHTML = (window.VIDEOS || []).map((v) => `
    <a class="vid vid--${v.kind}" href="${v.url}" target="_blank" rel="noopener">
      <div class="vid__media">
        <img src="${IMG(v.img)}" alt="${v.title}" loading="lazy" decoding="async" draggable="false">
        <span class="vid__play" aria-hidden="true"><i class="ph-fill ph-play"></i></span>
      </div>
      <div class="vid__meta"><b>${v.title}</b><span class="mono">${v.url.includes("instagram") ? "Instagram" : "YouTube"} ${v.year}</span></div>
    </a>`).join("");

  const railBtns = $$("[data-rail]");
  const railState = () => {
    railBtns[0].disabled = rail.scrollLeft < 8;
    railBtns[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  railBtns.forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * rail.clientWidth * 0.75, behavior: "smooth" })));
  let railTick = false;
  rail.addEventListener("scroll", () => {
    if (railTick) return;
    railTick = true;
    requestAnimationFrame(() => { railState(); railTick = false; });
  }, { passive: true });
  railState();

  // drag to scroll with the mouse (touch already scrolls natively).
  // Links start a native link-drag in Firefox and Safari, which cancels the gesture, so block it.
  rail.addEventListener("dragstart", (e) => e.preventDefault());
  let drag = null;
  rail.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; rail.classList.add("is-grabbing"); }
    if (drag.moved) rail.scrollLeft = drag.left - dx;
  });
  const endRailDrag = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    rail.classList.remove("is-grabbing");
    if (moved) {
      // settle on the nearest card once released
      const card = $$(".vid", rail).reduce((best, el) => Math.abs(el.offsetLeft - rail.scrollLeft - parseFloat(getComputedStyle(rail).paddingLeft)) < Math.abs(best.offsetLeft - rail.scrollLeft - parseFloat(getComputedStyle(rail).paddingLeft)) ? el : best);
      rail.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(rail).paddingLeft), behavior: "smooth" });
    }
  };
  window.addEventListener("pointerup", endRailDrag);
  window.addEventListener("pointercancel", endRailDrag);

  /* ---------------- principles: highlight the one in focus ---------------- */
  const principles = $$(".principle");
  const pIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) principles.forEach((p) => p.classList.toggle("is-active", p === en.target));
  }), { rootMargin: "-42% 0px -42% 0px" });
  principles.forEach((p) => pIO.observe(p));
  if (principles[0]) principles[0].classList.add("is-active");

  /* ---------------- experience accordion ---------------- */
  $$(".xp__head").forEach((h) => h.addEventListener("click", () => {
    const item = h.parentElement;
    const open = !item.classList.contains("is-open");
    item.classList.toggle("is-open", open);
    h.setAttribute("aria-expanded", String(open));
  }));

  /* ---------------- count up ---------------- */
  const counters = $$("[data-count]");
  const suffix = (c) => c.dataset.suffix ?? "+";
  if (!reduced) counters.forEach((c) => (c.textContent = "0" + suffix(c)));
  else counters.forEach((c) => (c.textContent = c.dataset.count + suffix(c)));
  const countIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const end = +en.target.dataset.count, t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      en.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 4))) + suffix(en.target);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  if (!reduced) counters.forEach((c) => countIO.observe(c));


  /* =========================================================
     ORBIT: the generated scene. Thousands of thin blue strokes orbit on a tilted
     disc around the portrait (like light around a black hole). The cursor bends
     them like a small gravity well, and the orbit speeds up as you scroll away.
     ========================================================= */
  function createOrbit(canvas, { center, color, density = 1, fade = 0.035, strength = 1 }) {
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, parts = [], running = false, visible = true, raf = 0;
    const mouse = { x: -9999, y: -9999, on: false };
    let spin = 1;

    const TILT = 0.36, ROT = -0.3, cosR = Math.cos(ROT), sinR = Math.sin(ROT);
    const spawn = (p, C) => {
      p.r = C.r * (0.82 + Math.pow(Math.random(), 1.6) * 2.4);
      p.a = Math.random() * Math.PI * 2;
      p.w = 0.0085 * Math.pow(C.r / p.r, 1.5) * (0.75 + Math.random() * 0.5);
      p.life = 260 + Math.random() * 520;
      p.alpha = Math.min(1, (0.16 + Math.random() * 0.5 * Math.pow(C.r / p.r, 0.7)) * strength);
      p.lw = (0.5 + Math.random() * 0.9) * dpr;
      p.fresh = true;
      return p;
    };
    const place = (p, C) => {
      const x = Math.cos(p.a) * p.r, y = Math.sin(p.a) * p.r * TILT;
      let px = C.x + x * cosR - y * sinR, py = C.y + x * sinR + y * cosR;
      if (mouse.on) {                         // gravity well around the cursor
        const dx = mouse.x - px, dy = mouse.y - py, d2 = dx * dx + dy * dy;
        const f = Math.min(0.5, 2600 / (d2 + 2600));
        px += dx * f * 0.55; py += dy * f * 0.55;
      }
      return [px * dpr, py * dpr];
    };
    const resize = () => {
      const r = host.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const n = Math.round(Math.min(1700, Math.max(380, (W * H) / 820)) * density);
      const C = center(W, H);
      parts = Array.from({ length: n }, () => spawn({}, C));
    };
    const BUCKETS = 4;
    const step = () => {
      const C = center(W, H);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${fade})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      const paths = Array.from({ length: BUCKETS }, () => new Path2D());
      for (const p of parts) {
        const [x0, y0] = place(p, C);
        p.a += p.w * spin;
        p.r += Math.sin(p.a * 3 + p.life * 0.01) * 0.06;
        if (--p.life < 0) { spawn(p, C); continue; }
        const [x1, y1] = place(p, C);
        if (p.fresh) { p.fresh = false; continue; }
        const b = Math.min(BUCKETS - 1, Math.floor(p.alpha * BUCKETS * 1.6));
        paths[b].moveTo(x0, y0); paths[b].lineTo(x1, y1);
      }
      ctx.lineCap = "round";
      for (let b = 0; b < BUCKETS; b++) {
        ctx.strokeStyle = color(Math.min(0.85, (b + 0.8) / (BUCKETS * 1.6)));
        ctx.lineWidth = (0.8 + b * 0.3) * dpr;
        ctx.stroke(paths[b]);
      }
    };
    const loop = () => { step(); raf = running ? requestAnimationFrame(loop) : 0; };
    const play = () => { if (!running && visible && !document.hidden && !reduced) { running = true; raf = requestAnimationFrame(loop); } };
    const pause = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    if (reduced) { for (let i = 0; i < 240; i++) step(); }       // one still frame
    new ResizeObserver(() => { resize(); if (reduced) for (let i = 0; i < 240; i++) step(); }).observe(host);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }).observe(host);
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = e.pointerType === "mouse";
    });
    host.addEventListener("pointerleave", () => (mouse.on = false));
    return { setSpin: (v) => (spin = v), play };
  }

  const heroOrbit = $("#orbit");
  if (heroOrbit) {
    const frameImg = $(".frame__img");
    const o = createOrbit(heroOrbit, {
      center: () => {
        const h = heroOrbit.parentElement.getBoundingClientRect(), r = frameImg.getBoundingClientRect();
        return { x: r.left + r.width / 2 - h.left, y: r.top + r.height / 2 - h.top, r: r.width * 0.78 };
      },
      color: (a) => `rgba(73, 114, 255, ${a})`,
    });
    // spin up while the hero scrolls away
    let queued = false;
    addEventListener("scroll", () => {
      if (queued) return; queued = true;
      requestAnimationFrame(() => { queued = false; o.setSpin(1 + 3 * Math.min(1, scrollY / innerHeight)); });
    }, { passive: true });
  }
  const contactOrbit = $("#orbit2");
  if (contactOrbit) {
    createOrbit(contactOrbit, {
      center: (w, h) => ({ x: w * (w > 760 ? 0.78 : 0.7), y: h * 0.42, r: Math.min(w, h) * 0.22 }),
      color: (a) => `rgba(142, 166, 255, ${a})`,
      density: 0.6, fade: 0.05, strength: 1.3,
    });
  }

  /* ---------------- live San Sebastián clock ---------------- */
  const clocks = $$("[data-clock]"), zones = $$("[data-tz]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    // GMT+1 in winter, GMT+2 in summer
    const tzFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", timeZoneName: "shortOffset" });
    const tickClock = () => {
      const now = new Date(), v = fmt.format(now);
      clocks.forEach((c) => (c.textContent = v));
      const tz = tzFmt.formatToParts(now).find((p) => p.type === "timeZoneName")?.value;
      if (tz) zones.forEach((z) => (z.textContent = tz));
    };
    tickClock(); setInterval(tickClock, 1000);
  }

  /* ---------------- spotlight on the artifact cards ---------------- */
  $$(".art").forEach((card) => card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - r.left + "px");
    card.style.setProperty("--y", e.clientY - r.top + "px");
  }));

  /* ---------------- before / after slider ---------------- */
  const ba = $(".ba");
  if (ba) {
    const range = $(".ba__range", ba);
    const set = (v) => { ba.style.setProperty("--pos", v + "%"); range.value = v; };
    range.addEventListener("input", () => set(+range.value));
    range.addEventListener("pointerdown", () => ba.classList.add("is-drag"));
    addEventListener("pointerup", () => ba.classList.remove("is-drag"));
    // a one-time sweep when it first comes into view, so it's obvious it can be dragged
    if (!reduced) {
      const sweepIO = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        sweepIO.disconnect();
        const keys = [[0, 50], [700, 18], [1500, 82], [2200, 50]];
        const t0 = performance.now();
        const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
        const tick = (t) => {
          if (ba.classList.contains("is-drag")) return;
          const dt = t - t0;
          const i = keys.findIndex(([at]) => at > dt);
          if (i === -1) { set(50); return; }
          const [ta, va] = keys[i - 1], [tb, vb] = keys[i];
          set(va + (vb - va) * ease((dt - ta) / (tb - ta)));
          requestAnimationFrame(tick);
        };
        setTimeout(() => requestAnimationFrame(tick), 400);
      }, { threshold: 0.6 });
      sweepIO.observe(ba);
    }
  }

  /* ---------------- case study story: sticky screen follows the steps ---------------- */
  const steps = $$(".step");
  if (steps.length) {
    const screens = $$(".story__screen img"), labels = $$(".story__labels span"), line = $(".growth__line");
    const activate = (i) => {
      steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
      screens.forEach((im, k) => im.classList.toggle("is-on", k === i));
      labels.forEach((l, k) => l.classList.toggle("is-on", k <= i));
      if (line) line.style.setProperty("--growth", String(1 - (i + 1) / steps.length));
    };
    const stepIO = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) activate(steps.indexOf(en.target));
    }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => stepIO.observe(s));
  }

  /* ---------------- copy email ---------------- */
  const toast = $("#toast");
  let toastTimer;
  const showToast = (msg) => {
    $("span", toast).textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-on"), 2200);
  };
  $("#copyEmail").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast(T.copied); }
    catch { location.href = "mailto:" + email; }
  });

  watchReveal();

  /* =========================================================
     HERO CANVAS
     Hover a layer to inspect it, drag it with Move (V),
     draw with Pen (P), edit copy with Text (T), Reset (R).
     ========================================================= */
  const hero = $("#hero");
  const sel = $("#sel"), selName = $(".sel__name", sel), selSize = $(".sel__size", sel);
  const collab = $("#collab");
  const ink = $("#ink");
  const layers = $$("[data-layer]", hero);
  const editables = $$("[data-editable]", hero);
  const original = editables.map((el) => el.innerHTML);
  let tool = "move";
  let selected = null;     // clicked layer
  let hovered = null;
  let userActive = false;

  const rel = (el) => {
    const r = el.getBoundingClientRect(), h = hero.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  };
  function showSel(el, instant = false) {
    if (!el) { sel.classList.remove("is-on"); return; }
    const { x, y, w, h } = rel(el);
    sel.classList.toggle("is-instant", instant);
    sel.style.transform = `translate(${x - 6}px, ${y - 6}px)`;
    sel.style.width = w + 12 + "px";
    sel.style.height = h + 12 + "px";
    selName.textContent = el.dataset.layer;
    selSize.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    sel.classList.add("is-on");
  }

  function setTool(t) {
    if (t === "reset") return resetCanvas();
    tool = t;
    hero.classList.remove("tool-move", "tool-pen", "tool-text");
    hero.classList.add("tool-" + t);
    $$(".tool[data-tool]").forEach((b) => b.dataset.tool !== "reset" && b.setAttribute("aria-pressed", String(b.dataset.tool === t)));
    editables.forEach((el) => el.toggleAttribute("contenteditable", t === "text"));
    if (t === "text") {
      const h1 = editables[0];
      h1.focus();
      const range = document.createRange();
      range.selectNodeContents(h1);
      range.collapse(false);
      const s = getSelection(); s.removeAllRanges(); s.addRange(range);
      selected = h1; showSel(h1);
    }
  }
  $$(".tool").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));

  function resetCanvas() {
    layers.forEach((el) => {
      el.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)";
      el.style.transform = "";
      el.dataset.tx = el.dataset.ty = 0;
      setTimeout(() => (el.style.transition = ""), 700);
    });
    editables.forEach((el, i) => (el.innerHTML = original[i]));
    ink.innerHTML = "";
    selected = null;
    setTool("move");
    setTimeout(() => showSel(hovered), 720);
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = e.target.isContentEditable || /INPUT|TEXTAREA/.test(e.target.tagName);
    if (e.key === "Escape" && tool === "text") { e.target.blur && e.target.blur(); setTool("move"); return; }
    if (typing || dlg.open || !desktop.matches) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom < 80) return; // only while the canvas is on screen
    const map = { v: "move", p: "pen", t: "text", r: "reset" };
    const t = map[e.key.toLowerCase()];
    if (t) { e.preventDefault(); setTool(t); }
  });

  // hover + select
  hero.addEventListener("pointerover", (e) => {
    if (!desktop.matches) return;
    const l = e.target.closest("[data-layer]");
    if (l && l !== hovered) { hovered = l; if (!dragging) showSel(l); }
  });
  hero.addEventListener("pointerout", (e) => {
    if (!desktop.matches || dragging) return;
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-layer]");
    if (!to && e.target.closest("[data-layer]")) { hovered = null; showSel(selected); }
  });
  hero.addEventListener("pointerenter", () => { userActive = true; collab.classList.remove("is-on"); });
  hero.addEventListener("pointerleave", () => { userActive = false; hovered = null; showSel(selected); scheduleDemo(2500); });

  // move tool: drag layers around (no native image/link drag while doing it)
  hero.addEventListener("dragstart", (e) => e.preventDefault());
  let dragging = null;
  hero.addEventListener("pointerdown", (e) => {
    if (tool !== "move" || !desktop.matches || e.button !== 0) return;
    const l = e.target.closest("[data-layer]");
    if (!l) { selected = null; showSel(hovered); return; }
    selected = l;
    dragging = { el: l, x: e.clientX, y: e.clientY, tx: +l.dataset.tx || 0, ty: +l.dataset.ty || 0, moved: false };
    e.preventDefault();
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (!dragging.moved && Math.hypot(dx, dy) < 4) return;
    if (!dragging.moved) { dragging.moved = true; dragging.el.classList.add("is-dragging"); }
    const tx = dragging.tx + dx, ty = dragging.ty + dy;
    dragging.el.style.transform = `translate(${tx}px, ${ty}px)`;
    dragging.el.dataset.tx = tx; dragging.el.dataset.ty = ty;
    showSel(dragging.el, true);
  });
  const endLayerDrag = () => {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    d.el.classList.remove("is-dragging");
    if (d.moved) {
      // swallow the click that follows a drag so links inside a layer don't fire
      const swallow = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 60);
    }
    showSel(d.el);
  };
  window.addEventListener("pointerup", endLayerDrag);
  window.addEventListener("pointercancel", endLayerDrag);

  // pen tool: freehand strokes
  let stroke = null;
  ink.addEventListener("pointerdown", (e) => {
    if (tool !== "pen") return;
    const h = hero.getBoundingClientRect();
    stroke = document.createElementNS("http://www.w3.org/2000/svg", "path");
    stroke.dataset.d = `M${e.clientX - h.left} ${e.clientY - h.top}`;
    stroke.setAttribute("d", stroke.dataset.d + " l0.1 0");
    ink.appendChild(stroke);
    ink.setPointerCapture(e.pointerId);
  });
  ink.addEventListener("pointermove", (e) => {
    if (!stroke) return;
    const h = hero.getBoundingClientRect();
    stroke.dataset.d += ` L${(e.clientX - h.left).toFixed(1)} ${(e.clientY - h.top).toFixed(1)}`;
    stroke.setAttribute("d", stroke.dataset.d);
  });
  ink.addEventListener("pointerup", () => (stroke = null));

  window.addEventListener("resize", () => {
    showSel(selected || hovered, true);
    const active = navLinks.find((a) => a.classList.contains("is-active"));
    if (active) movePill(active);
  });

  // collaborator cursor: a short self-running demo of the canvas
  const demoOrder = layers.filter((l) => l.dataset.demo).sort((a, b) => a.dataset.demo - b.dataset.demo);
  let demoIdx = 0, demoTimer = null, heroVisible = true, cur = { x: 0, y: 0 };
  function scheduleDemo(delay) {
    clearTimeout(demoTimer);
    if (reduced || !desktop.matches) return;
    demoTimer = setTimeout(demoStep, delay);
  }
  function demoStep() {
    if (userActive || !heroVisible || dlg.open || tool !== "move") return scheduleDemo(2500);
    const l = demoOrder[demoIdx++ % demoOrder.length];
    const { x, y, w, h } = rel(l);
    const to = { x: x + w * 0.72, y: y + h * 0.62 };
    collab.classList.add("is-on");
    collab.animate(
      [{ transform: `translate(${cur.x}px, ${cur.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }],
      { duration: 1200, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" }
    ).finished.then(() => {
      cur = to;
      if (!userActive) { selected = null; showSel(l); }
      scheduleDemo(2200);
    }).catch(() => {});
  }
  new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }).observe(hero);
  if (!reduced) {
    const start = rel(demoOrder[0] || hero);
    cur = { x: start.x + start.w + 60, y: start.y - 40 };
    collab.style.transform = `translate(${cur.x}px, ${cur.y}px)`;
    scheduleDemo(2600);
  }
})();
