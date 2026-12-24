(() => {
  "use strict";

  // Hotel WhatsApp number: country code first, no "+" or leading zero
  const WA_NUMBER = "2348139026300";

  const $ = id => document.getElementById(id);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const on = (element, type, handler) => element && element.addEventListener(type, handler);
  const openWhatsApp = lines =>
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");

  /* Header, footer year and mobile menu */
  const header = $("hd"), toggle = $("tog"), links = $("links");
  $("yr").textContent = new Date().getFullYear();

  const styleHeader = () => header.classList.toggle("sc", window.scrollY > 40);
  window.addEventListener("scroll", styleHeader, { passive: true });
  styleHeader();

  const setMenu = open => {
    links.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  on(toggle, "click", () => setMenu(!links.classList.contains("open")));
  $$("#links a").forEach(link => on(link, "click", () => setMenu(false)));

  /* Scroll effects */
  if ("IntersectionObserver" in window) {
    const current = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach(e => {
        $$("#links a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-42% 0px -50% 0px" });
    $$("main section[id]").forEach(section => current.observe(section));

    const reveal = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach(e => {
        e.target.classList.add("in");
        reveal.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(element => reveal.observe(element));
  } else {
    document.documentElement.classList.remove("js");
  }

  /* Missing pictures show a labelled box */
  const showPlaceholder = image => {
    image.hidden = true;
    image.parentElement.classList.add("ph");
    image.parentElement.dataset.l ||= image.alt || "Image unavailable";
  };
  $$("img[src]:not([src=''])").forEach(image => {
    on(image, "error", () => showPlaceholder(image));
    if (image.complete && !image.naturalWidth) showPlaceholder(image);
  });

  /* Gallery viewer */
  const lightbox = $("lb");
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  };
  $$(".gi").forEach(button => on(button, "click", () => {
    const image = button.querySelector("img");
    if (image.hidden) return;
    $("lbi").src = image.src;
    $("lbi").alt = image.alt;
    $("lbc").textContent = button.dataset.c || image.alt;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    $("lbx").focus();
  }));
  on($("lbx"), "click", closeLightbox);
  on(lightbox, "click", e => e.target === lightbox && closeLightbox());
  on(document, "keydown", e => {
    if (e.key !== "Escape") return;
    setMenu(false);
    closeLightbox();
  });

  /* Quick WhatsApp buttons */
  $$("[data-wa]").forEach(button => on(button, "click", e => {
    e.preventDefault();
    openWhatsApp([button.dataset.wa]);
  }));

  /* Booking */
  const roomSelect = $("rt"), roomCount = $("nr"), checkIn = $("ci"), checkOut = $("co");
  const rooms = $$(".room").map(room => ({ ...room.dataset }));

  roomSelect.add(new Option("Choose your room", ""));
  rooms.forEach(r => roomSelect.add(new Option(`${r.name} (₦${r.price}/night)`, r.id)));

  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  checkIn.min = checkOut.min = today;

  const totalText = () => {
    const room = rooms.find(r => r.id === roomSelect.value);
    if (!room) return "Choose a room to see the price.";

    const count = Number(roomCount.value);
    const nights = Math.round((new Date(checkOut.value) - new Date(checkIn.value)) / 86400000);
    const amount = Number(room.price.replace(/,/g, "")) * count * (nights > 0 ? nights : 1);
    const price = `₦${amount.toLocaleString("en-NG")}`;
    const roomText = `${count} room${count > 1 ? "s" : ""}`;

    return nights > 0
      ? `Total: ${price} (${roomText} x ${nights} night${nights > 1 ? "s" : ""})`
      : `${price} per night for ${roomText}. Choose your dates to see the total.`;
  };
  const showTotal = () => { $("total").textContent = totalText(); };

  on(checkIn, "change", () => {
    checkOut.min = checkIn.value || today;
    if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = "";
  });
  [roomSelect, roomCount, checkIn, checkOut].forEach(field => on(field, "change", showTotal));
  $$("[data-pick]").forEach(button => on(button, "click", () => {
    roomSelect.value = button.dataset.pick;
    showTotal();
  }));
  showTotal();

  on($("bf"), "submit", e => {
    e.preventDefault();
    const note = $("bn");

    if (checkOut.value <= checkIn.value) {
      note.textContent = "Check-out must be after the check-in date.";
      note.style.color = "#f0a18d";
      checkOut.focus();
      return;
    }

    openWhatsApp([
      "Hello J Venue, I would like to make a booking.",
      "",
      `Name: ${$("nm").value}`,
      `Phone: ${$("ph").value}`,
      `Email: ${$("em").value}`,
      `Room: ${roomSelect.selectedOptions[0].text}`,
      `Number of rooms: ${roomCount.value}`,
      `Guests: ${$("gu").value}`,
      `Check-in: ${checkIn.value}`,
      `Check-out: ${checkOut.value}`,
      totalText()
    ]);

    note.style.color = "";
    note.textContent = "Opening WhatsApp with your booking request...";
    e.target.reset();
    checkOut.min = today;
    showTotal();
  });

  /* Contact form */
  on($("cf"), "submit", e => {
    e.preventDefault();
    openWhatsApp(["Hello J Venue,", "", `Name: ${$("cn").value}`, `Email: ${$("ce").value}`, "", $("cm").value]);
    $("cn2").textContent = "Opening WhatsApp with your message...";
    e.target.reset();
  });
})();
