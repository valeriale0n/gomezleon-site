/* Gomez Leon — small progressive enhancements. The site works without JS. */
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");

  // Header border on scroll
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.querySelector(".visually-hidden").textContent = open ? "Close menu" : "Open menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) toggle.click();
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Portfolio filters
  var filterBtns = document.querySelectorAll("[data-filter]");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      document.querySelectorAll(".project-card[data-sector]").forEach(function (card) {
        card.hidden = !(f === "all" || card.getAttribute("data-sector") === f);
      });
    });
  });

  // Contact form: async submit with graceful fallback to normal POST
  var form = document.querySelector("form[data-contact]");
  if (form) {
    var status = form.querySelector(".form-status");
    var params = new URLSearchParams(window.location.search);
    if (params.get("status") === "sent") show("ok", "Thank you. Your message has been received — we will reply within two business days.");
    if (params.get("status") === "error") show("err", "Something went wrong. Please email info@gomezleon.com or call 305-491-8486.");
    var started = form.querySelector("input[name=started]");
    if (started) started.value = String(Date.now());

    form.addEventListener("submit", function (e) {
      if (!form.checkValidity()) return;
      if (form.getAttribute("data-preview") === "true") {
        e.preventDefault();
        show("ok", "Preview only: on Hostinger this form sends the message to the studio inbox.");
        return;
      }
      if (!window.fetch) return;
      e.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (res.ok) { form.reset(); show("ok", "Thank you. Your message has been received — we will reply within two business days."); }
          else { show("err", res.message || "Please review the highlighted fields and try again."); }
        })
        .catch(function () { show("err", "We could not send your message. Please email info@gomezleon.com or call 305-491-8486."); })
        .then(function () { btn.disabled = false; });
    });

    function show(kind, msg) {
      if (!status) return;
      status.className = "form-status is-visible " + kind;
      status.textContent = msg;
    }
  }
})();
