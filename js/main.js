/* Barista HQ Perth - landing page scripts */
(function () {
  "use strict";

  const form = document.getElementById("bookingForm");
  const success = document.getElementById("bookSuccess");
  const courseSelect = document.getElementById("course");
  const dateInput = document.getElementById("date");
  const header = document.querySelector(".site-header");
  const mobileCta = document.getElementById("mobileCta");
  const bookSection = document.getElementById("book");

  /* Footer year */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* Earliest bookable date = tomorrow */
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = tomorrow.toISOString().split("T")[0];

  /* "Book this course" buttons: preselect the course, then jump to the form */
  document.querySelectorAll(".js-pick-course").forEach(function (btn) {
    btn.addEventListener("click", function () {
      courseSelect.value = btn.dataset.course;
      clearError(courseSelect);
      bookSection.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      // focus after scrolling so keyboard users land in the form
      setTimeout(function () { dateInput.focus({ preventScroll: true }); }, 500);
    });
  });

  /* Header shadow once the page scrolls */
  window.addEventListener("scroll", function () {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }, { passive: true });

  /* Mobile sticky button: hidden while the hero's own button or the booking form is on screen */
  const heroActions = document.querySelector(".hero-actions");
  const onScreen = new Map();
  mobileCta.classList.add("is-hidden");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { onScreen.set(e.target, e.isIntersecting); });
      const hide = onScreen.get(heroActions) || onScreen.get(bookSection);
      mobileCta.classList.toggle("is-hidden", !!hide);
    }, { threshold: 0.15 });
    io.observe(heroActions);
    io.observe(bookSection);
  }

  /* Only one FAQ open at a time */
  const faqs = document.querySelectorAll(".faq-list details");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- Form validation ---------- */
  const messages = {
    course: "Choose a course.",
    date: "Choose a date from tomorrow onwards.",
    people: "Enter between 1 and 12 people.",
    name: "Enter your full name.",
    email: "Enter an email address like name@example.com.",
    phone: "Enter a mobile number, for example 0412 345 678."
  };

  function validate(field) {
    let ok = field.checkValidity() && field.value.trim() !== "";
    if (field.id === "phone") {
      const digits = field.value.replace(/\D/g, "");
      ok = digits.length >= 9 && digits.length <= 12;
    }
    if (ok) clearError(field); else showError(field, messages[field.id]);
    return ok;
  }

  function showError(field, msg) {
    const wrap = field.closest(".field");
    wrap.classList.add("has-error");
    wrap.querySelector(".error").textContent = msg;
    field.setAttribute("aria-invalid", "true");
  }

  function clearError(field) {
    const wrap = field.closest(".field");
    wrap.classList.remove("has-error");
    wrap.querySelector(".error").textContent = "";
    field.removeAttribute("aria-invalid");
  }

  form.querySelectorAll("input, select").forEach(function (field) {
    field.addEventListener("blur", function () { if (field.value) validate(field); });
    field.addEventListener("input", function () {
      if (field.closest(".field").classList.contains("has-error")) validate(field);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const fields = Array.from(form.querySelectorAll("input, select"));
    const invalid = fields.filter(function (f) { return !validate(f); });

    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));

    /*
      SEND THE BOOKING HERE.
      Example with fetch to your own endpoint:

      fetch("https://your-endpoint.example/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).then(showSuccess);
    */
    console.log("Booking request:", data);
    showSuccess(data);
  });

  function showSuccess(data) {
    document.getElementById("successName").textContent = data.name.split(" ")[0];
    document.getElementById("successCourse").textContent = data.course;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  document.getElementById("bookAnother").addEventListener("click", function () {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    courseSelect.focus();
  });

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
})();
