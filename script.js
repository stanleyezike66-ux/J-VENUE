
(() => {
  "use strict";

  // Confirm that this is the hotel's correct WhatsApp number.
  // Use country code and number without the leading zero or "+".
  const WA_NUMBER = "2348139026300";

  const $ = id => document.getElementById(id);
  const $$ = selector => document.querySelectorAll(selector);

  const openWhatsApp = message => {
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Current year
  const year = $("yr");
  if (year) year.textContent = new Date().getFullYear();

  // Header scroll style
  const header = $("hd");
  const updateHeader = () => {
    if (header) header.classList.toggle("sc", window.scrollY > 40);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // Mobile navigation
  const toggle = $("tog");
  const links = $("links");

  const closeMenu = () => {
    if (!toggle || !links) return;
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      toggle.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    links.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Highlight the navigation link for the section in view
  if ("IntersectionObserver" in window && links) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const sectionId = entry.target.id;
        links.querySelectorAll("a[href^='#']").forEach(link => {
          link.classList.toggle(
            "on",
            link.getAttribute("href") === `#${sectionId}`
          );
        });
      });
    }, {
      rootMargin: "-42% 0px -50% 0px"
    });

    document.querySelectorAll("main section[id]").forEach(section => {
      sectionObserver.observe(section);
    });
  }

  // Reveal elements as they enter the viewport
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12
    });

    $$(".reveal").forEach(element => revealObserver.observe(element));
  } else {
    $$(".reveal").forEach(element => element.classList.add("in"));
    document.documentElement.classList.remove("js");
  }

  // Replace missing images with labelled placeholders
  const handleImageError = image => {
    if (image.dataset.optional !== undefined) {
      image.hidden = true;
      return;
    }

    image.hidden = true;
    const parent = image.parentElement;
    if (!parent) return;

    parent.classList.add("ph");
    if (!parent.dataset.l) {
      parent.dataset.l = image.alt || "Image unavailable";
    }
  };

  $$("img").forEach(image => {
    image.addEventListener("error", () => handleImageError(image));

    if (image.complete && image.naturalWidth === 0 && image.getAttribute("src")) {
      handleImageError(image);
    }
  });

  // Gallery lightbox
  const lightbox = $("lb");
  const lightboxImage = $("lbi");
  const lightboxCaption = $("lbc");
  const closeLightboxButton = $("lbx");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  };

  $$(".gi").forEach(button => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image || image.hidden || !lightbox) return;

      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = button.dataset.c || image.alt;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";

      if (closeLightboxButton) closeLightboxButton.focus();
    });
  });

  if (closeLightboxButton) {
    closeLightboxButton.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLightbox();
  });

  // Restaurant menu button
  $$("[data-wa]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      openWhatsApp(button.dataset.wa);
    });
  });

  // Populate room selector from the room cards
  const roomSelect = $("rt");

  if (roomSelect) {
    $$(".room").forEach(room => {
      const option = document.createElement("option");
      option.value = room.dataset.id;
      option.textContent =
        `${room.dataset.name} (₦${room.dataset.price}/night)`;
      roomSelect.appendChild(option);
    });

    // Select the room when a room-card booking link is clicked
    $$("[data-pick]").forEach(button => {
      button.addEventListener("click", () => {
        roomSelect.value = button.dataset.pick;
      });
    });
  }

  // Set minimum booking dates to today
  const checkIn = $("ci");
  const checkOut = $("co");

  const formatDate = date => {
    const yearValue = date.getFullYear();
    const monthValue = String(date.getMonth() + 1).padStart(2, "0");
    const dayValue = String(date.getDate()).padStart(2, "0");
    return `${yearValue}-${monthValue}-${dayValue}`;
  };

  const today = formatDate(new Date());

  if (checkIn && checkOut) {
    checkIn.min = today;
    checkOut.min = today;

    checkIn.addEventListener("change", () => {
      checkOut.min = checkIn.value || today;

      if (checkOut.value && checkOut.value <= checkIn.value) {
        checkOut.value = "";
      }
    });
  }

  // Booking form -> WhatsApp
  const bookingForm = $("bf");
  const bookingNote = $("bn");

  if (bookingForm) {
    bookingForm.addEventListener("submit", event => {
      event.preventDefault();

      if (checkIn && checkOut && checkOut.value <= checkIn.value) {
        bookingNote.textContent = "Check-out must be after the check-in date.";
        bookingNote.style.color = "#f0a18d";
        checkOut.focus();
        return;
      }

      const selectedRoom = roomSelect
        ? roomSelect.options[roomSelect.selectedIndex].text
        : "Not selected";

      const message = [
        "Hello J Venue, I would like to make a booking.",
        "",
        `Name: ${$("nm").value}`,
        `Phone: ${$("ph").value}`,
        `Email: ${$("em").value}`,
        `Room: ${selectedRoom}`,
        `Guests: ${$("gu").value}`,
        `Check-in: ${checkIn.value}`,
        `Check-out: ${checkOut.value}`
      ].join("\n");

      openWhatsApp(message);

      if (bookingNote) {
        bookingNote.style.color = "";
        bookingNote.textContent = "Opening WhatsApp with your booking request...";
      }

      bookingForm.reset();
      checkIn.min = today;
      checkOut.min = today;
    });
  }

  // Contact form -> WhatsApp
  const contactForm = $("cf");
  const contactNote = $("cn2");

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const message = [
        "Hello J Venue,",
        "",
        `Name: ${$("cn").value}`,
        `Email: ${$("ce").value}`,
        "",
        $("cm").value
      ].join("\n");

      openWhatsApp(message);

      if (contactNote) {
        contactNote.textContent = "Opening WhatsApp with your message...";
      }

      contactForm.reset();
    });
  }
})();
