document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  // Reading progress and compact navigation state.
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  let ticking = false;
  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progress.style.width = (ratio * 100) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  // Accessible responsive navigation.
  const closeMenu = () => {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Открыть меню");
  };
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(opened));
      toggle.setAttribute("aria-label", opened ? "Закрыть меню" : "Открыть меню");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("click", event => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Reveal content progressively, without hiding it when JS is unavailable.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // Full-screen gallery viewer with keyboard navigation.
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  if (!galleryItems.length) return;

  const lightbox = document.querySelector(".lightbox") || document.createElement("div");
  if (!lightbox.parentNode) {
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-hidden", "true");
    document.body.appendChild(lightbox);
  }

  let image = lightbox.querySelector("img");
  if (!image) {
    image = document.createElement("img");
    image.alt = "";
    lightbox.appendChild(image);
  }
  let caption = lightbox.querySelector(".lightbox-caption");
  if (!caption) {
    caption = document.createElement("div");
    caption.className = "lightbox-caption";
    lightbox.appendChild(caption);
  }
  let close = lightbox.querySelector(".lightbox-close");
  if (!close) {
    close = document.createElement("button");
    close.className = "lightbox-close";
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть просмотр");
    close.textContent = "×";
    lightbox.appendChild(close);
  }

  let activeIndex = -1;
  let previousFocus = null;
  const showImage = index => {
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeIndex];
    const match = item.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    if (!match) return;
    image.src = match[1];
    image.alt = item.dataset.caption || "Фотография Йошкар-Олы";
    caption.textContent = item.dataset.caption || "Йошкар-Ола";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const hide = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    image.removeAttribute("src");
    document.body.style.overflow = "";
    activeIndex = -1;
    if (previousFocus) previousFocus.focus();
  };

  galleryItems.forEach((item, index) => {
    item.setAttribute("aria-label", "Открыть фотографию: " + (item.dataset.caption || "Йошкар-Ола"));
    item.addEventListener("click", () => {
      previousFocus = item;
      showImage(index);
      close.focus();
    });
  });
  close.addEventListener("click", hide);
  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) hide();
  });
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") hide();
    if (event.key === "ArrowRight") showImage(activeIndex + 1);
    if (event.key === "ArrowLeft") showImage(activeIndex - 1);
  });
});