/* =========================================================
   Bellissimo Home — script.js
   Vanilla JS. No frameworks, no external libraries.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     CONFIG — lead delivery endpoint.
     Connect to your backend, CRM or an email service and set
     CONFIG.leadEndpoint. When empty, submissions are accepted
     on the frontend and the success state is shown.
     --------------------------------------------------------- */
  var CONFIG = { leadEndpoint: "", fallbackEmail: "guraldesign@gmail.com" };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  initPreloader(); // run ASAP so the brand intro covers the page before paint settles

  document.addEventListener("DOMContentLoaded", function () {
    setYear();
    initHeader();
    initMenu();
    initReveal();
    initCountUp();
    initFaq();
    initTestimonials();
    initHeroGallery();
    initBrandsMarquee();
    initHscroll();
    initWreelProgress();
    initLightbox();
    initModals();
    initForms();
    initQuiz();
    initStickyAndWidget();
    initSmoothAnchors();
  });

  function setYear() { var y = $("#year"); if (y) y.textContent = String(new Date().getFullYear()); }

  /* ---------------- Preloader (brand intro) ---------------- */
  function initPreloader() {
    var pre = $("#preloader");
    if (!pre) return;
    var root = document.documentElement;
    root.classList.add("is-preloading");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var MIN = reduce ? 250 : 1500;   // keep the intro visible long enough to read as a brand moment
    var MAX = 5000;                  // hard cap so a slow asset can never trap the user
    var start = Date.now();
    var done = false, removed = false;
    function remove() {
      if (removed) return; removed = true;
      pre.style.display = "none";
    }
    function finish() {
      if (done) return; done = true;
      var wait = Math.max(0, MIN - (Date.now() - start));
      setTimeout(function () {
        pre.classList.add("is-done");
        root.classList.remove("is-preloading");
        pre.addEventListener("transitionend", function (e) {
          if (e.target === pre && (e.propertyName === "transform" || e.propertyName === "opacity")) remove();
        });
        setTimeout(remove, 1600); // failsafe if transitionend never fires
      }, wait);
    }
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish);
    setTimeout(finish, MAX);
  }

  /* ---------------- Header ---------------- */
  function initHeader() {
    var bar = $("#bar");
    if (!bar) return;
    var lastY = window.pageYOffset, ticking = false, stopTimer = null;
    function update() {
      var y = window.pageYOffset;
      bar.setAttribute("data-state", y > 20 ? "scrolled" : "hero");
      if (y > lastY && y > 260) bar.classList.add("is-hidden");
      else if (y < lastY) bar.classList.remove("is-hidden");
      lastY = y; ticking = false;
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(function () { bar.classList.remove("is-hidden"); }, 700);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------------- Fullscreen menu ---------------- */
  function initMenu() {
    var menu = $("#menuOverlay"), toggle = $("#menuToggle"), close = $("#menuClose");
    if (!menu || !toggle) return;
    function open() { menu.classList.add("is-open"); menu.setAttribute("aria-hidden", "false"); toggle.setAttribute("aria-expanded", "true"); lockScroll(true); }
    function shut() { menu.classList.remove("is-open"); menu.setAttribute("aria-hidden", "true"); toggle.setAttribute("aria-expanded", "false"); lockScroll(false); }
    toggle.addEventListener("click", open);
    if (close) close.addEventListener("click", shut);
    $$(".menu__nav a, .menu__card a, .menu__contact a", menu).forEach(function (a) { a.addEventListener("click", shut); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) shut(); });
  }

  /* ---------------- Reveal ---------------- */
  function initReveal() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window) || !items.length) { items.forEach(function (el) { el.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Count up ---------------- */
  function initCountUp() {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    if (!("IntersectionObserver" in window)) { nums.forEach(function (n) { n.textContent = n.getAttribute("data-count") + (n.getAttribute("data-suffix") || ""); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { animateCount(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = target + suffix; return; }
    var start = null, dur = 1400;
    function tick(ts) { if (!start) start = ts; var p = Math.min((ts - start) / dur, 1); var e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(e * target) + suffix; if (p < 1) window.requestAnimationFrame(tick); }
    window.requestAnimationFrame(tick);
  }

  /* ---------------- FAQ ---------------- */
  function initFaq() {
    var items = $$(".faq__item");
    items.forEach(function (item, i) {
      var btn = $(".faq__q", item), panel = $(".faq__a", item);
      if (!btn || !panel) return;
      var pid = "faq-panel-" + i; panel.id = pid; btn.setAttribute("aria-controls", pid); panel.setAttribute("role", "region");
      btn.addEventListener("click", function () {
        var isOpen = item.classList.contains("is-open");
        items.forEach(function (other) {
          if (other !== item) { other.classList.remove("is-open"); var b = $(".faq__q", other), p = $(".faq__a", other); if (b) b.setAttribute("aria-expanded", "false"); if (p) p.style.maxHeight = null; }
        });
        if (isOpen) { item.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); panel.style.maxHeight = null; }
        else { item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); panel.style.maxHeight = panel.scrollHeight + "px"; }
      });
    });
    window.addEventListener("resize", function () { var open = $(".faq__item.is-open .faq__a"); if (open) open.style.maxHeight = open.scrollHeight + "px"; });
  }

  /* ---------------- Testimonials slider ---------------- */
  function initTestimonials() {
    var track = $("#testiTrack");
    if (!track) return;
    var cards = $$(".tcard", track);
    var prev = $("#testiPrev"), next = $("#testiNext"), counter = $("#testiCount");
    if (!cards.length) return;
    var i = 0;
    function step() {
      if (cards.length < 2) return cards[0].offsetWidth;
      return cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    }
    function show(n) {
      var max = cards.length - 1;
      i = n < 0 ? max : (n > max ? 0 : n);
      track.style.transform = "translateX(" + (-i * step()) + "px)";
      if (counter) counter.textContent = String(i + 1).padStart(2, "0");
    }
    if (prev) prev.addEventListener("click", function () { show(i - 1); });
    if (next) next.addEventListener("click", function () { show(i + 1); });
    var auto = setInterval(function () { if (!document.hidden) show(i + 1 > cards.length - 1 ? 0 : i + 1); }, 7000);
    [prev, next].forEach(function (b) { if (b) b.addEventListener("click", function () { clearInterval(auto); }); });
    window.addEventListener("resize", function () { track.style.transform = "translateX(" + (-i * step()) + "px)"; });
  }

  /* ---------------- Auto-scroll marquee (+ manual swipe) ---------------- */
  // Shared by the hero gallery and the brands strip. Content must be duplicated
  // (second half == first half) so the loop is seamless. Only activates when the
  // element is actually a scroll container (overflow-x auto/scroll) — so it never
  // fights the desktop CSS marquee, which uses overflow:hidden + a transform animation.
  function initAutoMarquee(el, itemSel, speed) {
    if (!el) return;
    var items = $$(itemSel, el);
    if (items.length < 2) return;
    $$("img", el).forEach(function (im) { im.draggable = false; });
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var ox = window.getComputedStyle(el).overflowX;
    if (ox !== "auto" && ox !== "scroll") return;                 // not a scroll carousel here
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // manual swipe only
    var paused = false, resumeTimer = null, running = true, pos = 0;
    function loopW() { var h = Math.floor(items.length / 2); return items[h].offsetLeft - items[0].offsetLeft; }
    function pause() { paused = true; if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; } }
    function resumeSoon() { if (resumeTimer) clearTimeout(resumeTimer); resumeTimer = setTimeout(function () { paused = false; }, 2500); }
    el.addEventListener("pointerdown", pause);
    el.addEventListener("pointerup", resumeSoon);
    el.addEventListener("pointercancel", resumeSoon);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("touchend", resumeSoon, { passive: true });
    el.addEventListener("scroll", function () { if (paused) resumeSoon(); }, { passive: true });
    document.addEventListener("visibilitychange", function () { running = !document.hidden; });
    function tick() {
      if (running && !paused) {
        var w = loopW();
        pos += speed;
        if (w > 0 && pos >= w) pos -= w;
        el.scrollLeft = pos;
      } else {
        pos = el.scrollLeft; // keep accumulator in sync while the user swipes
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }
  function initHeroGallery() { initAutoMarquee($(".hero__gallery"), ".hero__gallery-track img", 0.6); }
  function initBrandsMarquee() { initAutoMarquee($(".brands__marquee"), ".bcard", 0.4); }

  /* ---------------- Horizontal scroll drag ---------------- */
  var openReelLightbox = null; // wired up by initLightbox(); called on a clean card tap
  var DRAG_THRESHOLD = 7; // px before a press counts as a drag (not a tap)
  function initHscroll() {
    $$(".dragx").forEach(function (el) {
      var down = false, moved = false, captured = false, startX = 0, startY = 0, startScroll = 0;
      // stop the browser from native-dragging the card images (which hijacks the gesture)
      $$("img", el).forEach(function (img) { img.draggable = false; });
      el.addEventListener("dragstart", function (e) { e.preventDefault(); });
      el.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return; // primary button / touch / pen only
        down = true; moved = false; captured = false; el.classList.add("is-grabbing");
        startX = e.clientX; startY = e.clientY; startScroll = el.scrollLeft;
        // NOTE: do NOT capture the pointer here — capturing on pointerdown
        // redirects the follow-up `click` to .wreel and breaks tap-to-open on the cards.
      });
      el.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > DRAG_THRESHOLD) {
          moved = true;
          // only now claim the pointer, so the drag keeps tracking off-element
          try { el.setPointerCapture(e.pointerId); captured = true; } catch (err) {}
        }
        if (moved) el.scrollLeft = startScroll - dx;
      });
      function end(e) {
        if (down && !moved && e && e.type === "pointerup") {
          // a clean tap (no drag) -> open the lightbox for the tapped card
          var card = e.target && e.target.closest ? e.target.closest(".wcard") : null;
          if (card && typeof openReelLightbox === "function") {
            var cards = $$(".wcard", el);
            var i = cards.indexOf(card);
            if (i > -1) openReelLightbox(i);
          }
        }
        down = false; captured = false; el.classList.remove("is-grabbing");
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("lostpointercapture", end);
      // trackpad: only a horizontal gesture scrolls the carousel; vertical wheel must scroll the page
      el.addEventListener("wheel", function (e) {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical-dominant -> let the page scroll
        var max = el.scrollWidth - el.clientWidth;
        if (max <= 0) return;
        var atStart = el.scrollLeft <= 0, atEnd = el.scrollLeft >= max - 1;
        if ((e.deltaX < 0 && atStart) || (e.deltaX > 0 && atEnd)) return; // at the ends, let the page handle it
        el.scrollLeft += e.deltaX;
        e.preventDefault();
      }, { passive: false });
      // swallow the native click that follows a drag so nothing navigates accidentally
      el.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    });
  }

  /* ---------------- Realizacje progress indicator ---------------- */
  function initWreelProgress() {
    var reel = $(".wreel.dragx"), prog = $("#wreelProgress");
    if (!reel || !prog) return;
    var thumb = $(".wreel__progress-thumb", prog);
    if (!thumb) return;
    function update() {
      var max = reel.scrollWidth - reel.clientWidth;
      var ratio = reel.scrollWidth > 0 ? reel.clientWidth / reel.scrollWidth : 1;
      var w = Math.min(Math.max(ratio * 100, 12), 100);
      thumb.style.width = w + "%";
      var p = max > 0 ? reel.scrollLeft / max : 0;
      thumb.style.left = (p * (100 - w)) + "%";
    }
    reel.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    // drag the thumb to scroll the carousel
    var dragging = false, startX = 0, startLeft = 0;
    thumb.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; startLeft = thumb.offsetLeft;
      try { thumb.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    thumb.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var trackW = prog.clientWidth - thumb.offsetWidth;
      if (trackW <= 0) return;
      var nl = Math.min(Math.max(startLeft + (e.clientX - startX), 0), trackW);
      reel.scrollLeft = (nl / trackW) * (reel.scrollWidth - reel.clientWidth);
    });
    function up() { dragging = false; }
    thumb.addEventListener("pointerup", up);
    thumb.addEventListener("pointercancel", up);
    thumb.addEventListener("lostpointercapture", up);
    // click anywhere on the track to jump
    prog.addEventListener("pointerdown", function (e) {
      if (e.target === thumb) return;
      var r = prog.getBoundingClientRect();
      var p = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
      reel.scrollLeft = p * (reel.scrollWidth - reel.clientWidth);
    });
  }

  /* ---------------- Lightbox (realizacje gallery) ---------------- */
  function initLightbox() {
    var lb = $("#lightbox");
    if (!lb) return;
    var imgEl = $("#lightboxImg"), capEl = $("#lightboxCap");
    var cards = $$(".wreel .wcard");
    if (!cards.length) { return; }
    var data = cards.map(function (c) {
      var im = $("img", c), t = $(".wcard__title", c), tag = $(".wcard__tag", c);
      return { src: im ? im.getAttribute("src") : "", alt: im ? (im.getAttribute("alt") || "") : "", title: t ? t.textContent : "", tag: tag ? tag.textContent : "" };
    });
    var idx = 0;
    function render() {
      var d = data[idx];
      imgEl.src = d.src; imgEl.alt = d.alt;
      capEl.textContent = d.tag ? (d.tag + " — " + d.title) : d.title;
    }
    function open(n) {
      idx = (n + data.length) % data.length; render();
      lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); lockScroll(true);
    }
    function close() {
      lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); lockScroll(false);
    }
    function go(dir) { idx = (idx + dir + data.length) % data.length; render(); }
    // expose the opener so the carousel can fire it on a clean tap (pointer-capture
    // would otherwise steal the native click off the cards). Keep a direct click
    // listener too as a fallback for non-pointer / keyboard activation.
    openReelLightbox = open;
    cards.forEach(function (c, i) {
      c.addEventListener("click", function (e) {
        if (e.detail === 0) { open(i); } // keyboard/synthetic activation (no pointer)
      });
    });
    $$("[data-close-lightbox]", lb).forEach(function (el) { el.addEventListener("click", close); });
    var prev = $("#lightboxPrev"), next = $("#lightboxNext");
    if (prev) prev.addEventListener("click", function (e) { e.stopPropagation(); go(-1); });
    if (next) next.addEventListener("click", function (e) { e.stopPropagation(); go(1); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    });
    // swipe between images on touch
    var sx = 0, sy = 0;
    var stage = $(".lightbox__stage", lb);
    if (stage) {
      stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
  }

  /* ---------------- Modals ---------------- */
  var lastFocused = null;
  function openModal(id) {
    var modal = document.getElementById(id); if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); lockScroll(true);
    var f = getFocusable(modal); if (f.length) f[0].focus();
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); lockScroll(false);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function getFocusable(scope) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', scope).filter(function (el) { return el.offsetParent !== null; });
  }
  function initModals() {
    $$("[data-open-popup]").forEach(function (btn) { btn.addEventListener("click", function (e) { e.preventDefault(); configurePopup(btn.getAttribute("data-popup-variant")); openModal("popupModal"); }); });
    $$("[data-open-quiz]").forEach(function (btn) { btn.addEventListener("click", function (e) { e.preventDefault(); resetQuizView(); openModal("quizModal"); }); });
    $$(".modal").forEach(function (modal) { $$("[data-close-modal]", modal).forEach(function (el) { el.addEventListener("click", function () { closeModal(modal); }); }); });
    document.addEventListener("keydown", function (e) {
      var open = $(".modal.is-open"); if (!open) return;
      if (e.key === "Escape") { closeModal(open); return; }
      if (e.key === "Tab") trapFocus(e, open);
    });
  }
  function trapFocus(e, modal) {
    var f = getFocusable(modal); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function configurePopup(variant) {
    var heading = $("#popupHeading"), lead = $("#popupLead"), company = $("#p-company-field"), form = $("#popupForm");
    resetForm(form);
    if (variant === "b2b") {
      heading.textContent = "Współpraca dla architektów i projektantów";
      lead.textContent = "Zostaw kontakt — przedstawimy warunki współpracy i odpowiemy na Twoje pytania.";
      if (company) company.hidden = false;
    } else {
      heading.textContent = "Umów konsultację";
      lead.textContent = "Zostaw kontakt — oddzwonimy, aby omówić Twój projekt i przygotować indywidualną propozycję.";
      if (company) company.hidden = true;
    }
  }
  function lockScroll(on) { document.body.classList.toggle("is-locked", on); }

  /* ---------------- Validation ---------------- */
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  function isPhone(v) { var d = v.replace(/[^\d]/g, ""); return d.length >= 9 && d.length <= 15; }
  function setError(input, msg) { var f = input.closest(".field"); if (!f) return; f.classList.add("has-error"); var e = $('[data-error-for="' + input.id + '"]', f) || $(".field__error", f); if (e) e.textContent = msg; }
  function clearError(input) { var f = input.closest(".field"); if (!f) return; f.classList.remove("has-error"); var e = $(".field__error", f); if (e) e.textContent = ""; }
  function validateContactFields(scope, opts) {
    opts = opts || {}; var ok = true;
    var name = $('input[name="name"]', scope), phone = $('input[name="phone"]', scope), email = $('input[name="email"]', scope), consent = $('input[name="consent"]', scope);
    [name, phone, email].forEach(function (i) { if (i) clearError(i); }); if (consent) clearError(consent);
    if (name && !name.value.trim()) { setError(name, "Podaj swoje imię."); ok = false; }
    if (phone) { if (!phone.value.trim()) { setError(phone, "Podaj numer telefonu."); ok = false; } else if (!isPhone(phone.value)) { setError(phone, "Sprawdź numer telefonu — wygląda na niepełny."); ok = false; } }
    if (email) { if (!email.value.trim()) { setError(email, "Podaj adres e-mail."); ok = false; } else if (!isEmail(email.value)) { setError(email, "Sprawdź adres e-mail — wygląda na nieprawidłowy."); ok = false; } }
    if (opts.requireType) { var t = $('select[name="projectType"]', scope); if (t) { clearError(t); if (!t.value) { setError(t, "Wybierz typ projektu."); ok = false; } } }
    if (consent && !consent.checked) { setError(consent, "Zaznacz zgodę, abyśmy mogli się z Tobą skontaktować."); ok = false; }
    return ok;
  }
  function collectFields(scope) {
    var data = {};
    $$("input, select, textarea", scope).forEach(function (el) { if (!el.name) return; data[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    return data;
  }
  function resetForm(form) {
    if (!form) return; form.reset();
    $$(".field.has-error", form).forEach(function (f) { f.classList.remove("has-error"); });
    $$(".field__error", form).forEach(function (e) { e.textContent = ""; });
    var s = $("[data-success]", form); if (s) s.hidden = true;
    $$("button[type=submit]", form).forEach(function (b) { b.disabled = false; });
    $$(".field", form).forEach(function (f) { f.style.display = ""; });
  }

  /* ---------------- Lead delivery ---------------- */
  function deliverLead(payload) {
    if (!CONFIG.leadEndpoint) { return new Promise(function (r) { setTimeout(function () { r({ ok: true, simulated: true }); }, 500); }); }
    return fetch(CONFIG.leadEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
      .then(function (res) { return { ok: res.ok }; }).catch(function () { return { ok: false }; });
  }
  function submitForm(form, payload, btn) {
    var label = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Wysyłanie…"; }
    return deliverLead(payload).then(function (res) {
      if (btn) btn.textContent = label;
      if (res.ok) {
        var s = $("[data-success]", form); if (s) s.hidden = false;
        $$(".field", form).forEach(function (f) { if (!$("[data-success]", f)) f.style.display = "none"; });
        return true;
      } else { if (btn) btn.disabled = false; showFormError(form, "Coś poszło nie tak. Spróbuj ponownie lub zadzwoń: +48 789 440 979."); return false; }
    });
  }
  function showFormError(form, msg) {
    var e = $(".form__error", form);
    if (!e) { e = document.createElement("p"); e.className = "form__success form__error"; e.style.background = "rgba(154,47,47,.08)"; e.style.borderColor = "#9a2f2f"; e.style.color = "#9a2f2f"; form.appendChild(e); }
    e.textContent = msg; e.hidden = false;
  }

  /* ---------------- Forms ---------------- */
  function initForms() {
    var contact = $("#contactForm");
    if (contact) {
      contact.addEventListener("submit", function (e) { e.preventDefault(); if (!validateContactFields(contact, { requireType: true })) return; var d = collectFields(contact); d.source = "Formularz kontaktowy"; submitForm(contact, d, $("button[type=submit]", contact)); });
      bindLiveClear(contact);
    }
    var popup = $("#popupForm");
    if (popup) {
      popup.addEventListener("submit", function (e) { e.preventDefault(); if (!validateContactFields(popup)) return; var d = collectFields(popup); d.source = $("#p-company-field").hidden ? "Popup — konsultacja" : "Popup — współpraca B2B"; submitForm(popup, d, $("button[type=submit]", popup)); });
      bindLiveClear(popup);
    }
  }
  function bindLiveClear(form) {
    $$("input, select", form).forEach(function (el) { var ev = el.type === "checkbox" ? "change" : "input"; el.addEventListener(ev, function () { clearError(el); }); });
  }

  /* ---------------- Quiz ---------------- */
  var QUIZ_STEPS = [
    { q: "Co chcesz urządzić?", hint: "Możesz wybrać kilka odpowiedzi.", multi: true, options: ["Kuchnia na wymiar", "Szafa", "Garderoba", "Łazienka", "Sypialnia", "Pokój dziecięcy", "Salon", "Strefa TV", "Sofa", "Stół i krzesła", "Oświetlenie", "Drzwi wewnętrzne", "Parkiet / podłoga", "Lustra", "Dywany", "Dekoracje i akcesoria", "Pełne wyposażenie mieszkania", "Pełne wyposażenie domu", "Meble biurowe", "Przestrzeń komercyjna", "Inne"] },
    { q: "Dla jakiego obiektu dobierasz meble?", options: ["Mieszkanie", "Dom", "Apartament pod wynajem", "Biuro", "Lokal komercyjny", "Inne"] },
    { q: "Na jakim etapie jest projekt?", options: ["Zbieram inspiracje", "Mam projekt wnętrza", "Trwa remont", "Remont jest prawie zakończony", "Chcę zamówić w najbliższym czasie"] },
    { q: "Jaki budżet planujesz?", hint: "To pomoże nam dobrać rozwiązania w odpowiednim zakresie.", options: ["Do 10 000 zł", "10 000 – 30 000 zł", "30 000 – 50 000 zł", "50 000 – 100 000 zł", "100 000 – 200 000 zł", "Powyżej 200 000 zł", "Potrzebuję konsultacji"] },
    { q: "Jaki styl najbardziej Ci się podoba?", options: ["Nowoczesny minimalizm", "Nowoczesny premium", "Włoska klasyka", "Neoklasyka", "Nowoczesna klasyka", "Loft", "Styl skandynawski", "Nie wiem, potrzebuję konsultacji"] },
    { q: "Jakie materiały Ci się podobają?", hint: "Możesz wybrać kilka odpowiedzi.", multi: true, options: ["Naturalne drewno", "Fornir", "Lakierowane fronty", "MDF", "Szkło", "Kamień / gres", "Metal", "Tkanina", "Skóra", "Nie wiem, chcę otrzymać rekomendacje"] },
    { q: "Jakie kolory są Ci najbliższe?", options: ["Jasne odcienie", "Naturalne odcienie drewna", "Szarości", "Ciemne odcienie", "Kontrastowe rozwiązania", "Jeszcze nie wiem"] },
    { type: "contact", q: "Świetnie. Dokąd wysłać propozycję?", hint: "Zostaw kontakt — przygotujemy indywidualną wycenę dla Twojego wnętrza." }
  ];
  var quizState = { current: 0, answers: {} };

  function initQuiz() {
    QUIZ_STEPS.forEach(function (s, i) { quizState.answers[i] = s.multi ? [] : (s.type === "contact" ? {} : ""); });
    var next = $("#quizNext"), back = $("#quizBack");
    if (next) next.addEventListener("click", onQuizNext);
    if (back) back.addEventListener("click", onQuizBack);
  }
  function resetQuizView() {
    quizState.current = 0;
    QUIZ_STEPS.forEach(function (s, i) { quizState.answers[i] = s.multi ? [] : (s.type === "contact" ? {} : ""); });
    $("#quiz-root").hidden = false; $("#quizSuccess").hidden = true; renderQuizStep();
  }
  function renderQuizStep() {
    var idx = quizState.current, step = QUIZ_STEPS[idx], body = $("#quizBody"), total = QUIZ_STEPS.length;
    $("#quizBar").style.width = ((idx + 1) / total * 100) + "%";
    $("#quizStepLabel").textContent = "Krok " + (idx + 1) + " z " + total;
    $("#quizBack").style.visibility = idx === 0 ? "hidden" : "visible";
    $("#quizNext").textContent = step.type === "contact" ? "Wyślij i otrzymaj propozycję" : "Dalej";
    var html = '<div class="quiz__step"><p class="quiz__step-q">' + step.q + "</p>";
    if (step.hint) html += '<p class="quiz__step-hint">' + step.hint + "</p>";
    if (step.type === "contact") html += quizContactMarkup();
    else {
      html += '<div class="quiz__options ' + (step.multi ? "" : "quiz__options--single") + '">';
      step.options.forEach(function (opt) {
        var selected = step.multi ? quizState.answers[idx].indexOf(opt) > -1 : quizState.answers[idx] === opt;
        html += '<button type="button" class="quiz__option' + (selected ? " is-selected" : "") + '" data-opt="' + escapeAttr(opt) + '">';
        if (step.multi) html += '<span class="tick" aria-hidden="true"></span>';
        html += "<span>" + opt + "</span></button>";
      });
      html += "</div>";
    }
    html += '<p class="quiz__error" id="quizError">Wybierz przynajmniej jedną odpowiedź, aby przejść dalej.</p></div>';
    body.innerHTML = html;
    if (step.type === "contact") bindLiveClear(body);
    else $$(".quiz__option", body).forEach(function (btn) { btn.addEventListener("click", function () { onOptionClick(idx, step, btn); }); });
  }
  function quizContactMarkup() {
    return '<div class="form" id="quizContactForm">' +
      '<div class="field"><label for="q-name">Imię</label><input type="text" id="q-name" name="name" autocomplete="given-name" /><span class="field__error" data-error-for="q-name"></span></div>' +
      '<div class="field"><label for="q-phone">Numer telefonu</label><input type="tel" id="q-phone" name="phone" autocomplete="tel" inputmode="tel" /><span class="field__error" data-error-for="q-phone"></span></div>' +
      '<div class="field"><label for="q-email">E-mail</label><input type="email" id="q-email" name="email" autocomplete="email" inputmode="email" /><span class="field__error" data-error-for="q-email"></span></div>' +
      '<div class="field"><label for="q-comment">Komentarz (opcjonalnie)</label><textarea id="q-comment" name="comment" rows="2"></textarea></div>' +
      '<div class="field field--check"><label class="check"><input type="checkbox" id="q-consent" name="consent" /><span>Wyrażam zgodę na kontakt i przetwarzanie moich danych w celu obsługi zapytania.</span></label><span class="field__error" data-error-for="q-consent"></span></div>' +
      '</div>';
  }
  function onOptionClick(idx, step, btn) {
    var val = btn.getAttribute("data-opt"); hideQuizError();
    if (step.multi) {
      var arr = quizState.answers[idx], pos = arr.indexOf(val);
      if (pos > -1) { arr.splice(pos, 1); btn.classList.remove("is-selected"); } else { arr.push(val); btn.classList.add("is-selected"); }
    } else {
      quizState.answers[idx] = val;
      $$(".quiz__option", btn.parentNode).forEach(function (b) { b.classList.remove("is-selected"); });
      btn.classList.add("is-selected");
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(function () { if (quizState.current === idx) onQuizNext(); }, 300);
    }
  }
  function onQuizNext() {
    var idx = quizState.current, step = QUIZ_STEPS[idx];
    if (step.type === "contact") {
      var form = $("#quizContactForm");
      if (!validateContactFields(form)) return;
      quizState.answers[idx] = collectFields(form); submitQuiz(); return;
    }
    var answered = step.multi ? quizState.answers[idx].length > 0 : !!quizState.answers[idx];
    if (!answered) { showQuizError(); return; }
    if (idx < QUIZ_STEPS.length - 1) { quizState.current++; renderQuizStep(); }
  }
  function onQuizBack() { if (quizState.current > 0) { quizState.current--; renderQuizStep(); } }
  function showQuizError() { var e = $("#quizError"); if (e) e.classList.add("is-visible"); }
  function hideQuizError() { var e = $("#quizError"); if (e) e.classList.remove("is-visible"); }
  function submitQuiz() {
    var next = $("#quizNext"), label = next.textContent;
    next.disabled = true; next.textContent = "Wysyłanie…";
    deliverLead(buildQuizPayload()).then(function (res) {
      next.disabled = false; next.textContent = label;
      if (res.ok) { $("#quiz-root").hidden = true; $("#quizSuccess").hidden = false; }
      else showFormError($("#quizContactForm"), "Coś poszło nie tak. Spróbuj ponownie lub zadzwoń: +48 789 440 979.");
    });
  }
  function buildQuizPayload() {
    var a = quizState.answers;
    return { source: "Quiz — wycena projektu", pomieszczenia: a[0], obiekt: a[1], etap: a[2], budzet: a[3], styl: a[4], materialy: a[5], kolory: a[6], kontakt: a[7] };
  }

  /* ---------------- Sticky + widget ---------------- */
  function initStickyAndWidget() {
    var sticky = $(".sticky-cta"), widget = $("#widget"), toggle = $("#widgetToggle"), wmenu = $("#widgetMenu");
    function onScroll() {
      var show = window.pageYOffset > window.innerHeight * 0.7;
      if (sticky) sticky.classList.toggle("is-visible", show);
      if (widget) widget.classList.toggle("is-visible", show);
    }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    if (toggle && wmenu) {
      toggle.addEventListener("click", function () { var open = !wmenu.hidden; wmenu.hidden = open; toggle.setAttribute("aria-expanded", String(!open)); });
      document.addEventListener("click", function (e) { if (widget && !widget.contains(e.target)) { wmenu.hidden = true; toggle.setAttribute("aria-expanded", "false"); } });
      $$(".widget__item", wmenu).forEach(function (it) { it.addEventListener("click", function () { wmenu.hidden = true; toggle.setAttribute("aria-expanded", "false"); }); });
    }
  }

  /* ---------------- Smooth anchors ---------------- */
  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (href === "#" || a.hasAttribute("data-open-popup") || a.hasAttribute("data-open-quiz")) return;
        var target = document.querySelector(href); if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: top, behavior: prefersReduced() ? "auto" : "smooth" });
      });
    });
  }
  function prefersReduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function escapeAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

})();
