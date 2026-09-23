document.addEventListener("DOMContentLoaded", () => {
 
  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
 
  /* ---------- Sticky header on scroll ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
 
  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
 
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
 
  // Close mobile menu when a link is clicked
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
 
  /* ---------- Active link highlight on scroll ---------- */
  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");
 
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((a) => {
            a.classList.toggle("active-link", a.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((sec) => sectionObserver.observe(sec));
 
  /* ---------- Scroll-reveal entrance animation ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
 
  /* ---------- Gallery lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const galleryItems = document.querySelectorAll(".gallery-item");
 
  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const img = item.querySelector("img");
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = item.dataset.caption || "";
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  });
 
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  };
 
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
 
  /* ---------- Booking form ---------- */
  const bookingForm = document.getElementById("bookingForm");
  const formNote = document.getElementById("formNote");
  const checkin = document.getElementById("checkin");
  const checkout = document.getElementById("checkout");
 
  // prevent selecting a checkout date before check-in
  checkin.addEventListener("change", () => {
    checkout.min = checkin.value;
  });
 
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
 
    if (checkout.value && checkin.value && checkout.value <= checkin.value) {
      formNote.textContent = "Check-out date must be after check-in date.";
      formNote.style.color = "#e07a5f";
      return;
    }
 
    formNote.style.color = "";
    formNote.textContent = "Thank you! Your booking request has been received — we'll confirm shortly by email.";
    bookingForm.reset();
  });
 
  /* ---------- Contact form ---------- */
  const contactForm = document.getElementById("contactForm");
  const contactFormNote = document.getElementById("contactFormNote");
 
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    contactFormNote.textContent = "Thanks for reaching out — our team will get back to you soon.";
    contactForm.reset();
  });
 
});
 