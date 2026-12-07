document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  let scrollQueued = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      requestAnimationFrame(updateScroll);
      scrollQueued = true;
    }
  }, { passive: true });
  updateScroll();

  const closeMenu = () => {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Открыть меню");
  };
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.querySelector(".lightbox");
  if (!items.length || !lightbox) return;
  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector(".lightbox-caption");
  const close = lightbox.querySelector(".lightbox-close");
  const previous = lightbox.querySelector(".lightbox-prev");
  const next = lightbox.querySelector(".lightbox-next");
  let active = -1;
  let previousFocus = null;

  const imageUrl = item => {
    const match = item.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    return match ? match[1] : "";
  };
  const show = index => {
    active = (index + items.length) % items.length;
    const item = items[active];
    image.src = imageUrl(item);
    image.alt = item.dataset.caption || "Фотография Йошкар-Олы";
    caption.textContent = item.dataset.caption || "Йошкар-Ола";
  };
  const open = index => {
    previousFocus = document.activeElement;
    show(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    close.focus();
  };
  const hide = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    image.removeAttribute("src");
    document.body.style.overflow = "";
    active = -1;
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  };
  items.forEach((item, index) => {
    item.setAttribute("aria-label", "Открыть фотографию: " + (item.dataset.caption || "Йошкар-Ола"));
    item.addEventListener("click", () => open(index));
  });
  close.addEventListener("click", hide);
  previous.addEventListener("click", () => show(active - 1));
  next.addEventListener("click", () => show(active + 1));
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) hide();
  });
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") hide();
    if (event.key === "ArrowRight") show(active + 1);
    if (event.key === "ArrowLeft") show(active - 1);
  });
});