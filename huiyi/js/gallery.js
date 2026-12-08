import { site } from "./seasons.js";

const picker = document.querySelector("#picker");
const gallery = document.querySelector("#gallery");
const pager = document.querySelector("#pager");
const rail = document.querySelector("#rail");
const back = document.querySelector("#back");
const hint = document.querySelector("#hint");

let watch = null;
let frameCount = 0;

function framesOf(season) {
  return [
    { src: season.cover, caption: season.line, alt: season.name },
    ...season.photos.map((photo) => ({
      src: photo.src,
      caption: photo.caption,
      alt: photo.caption,
    })),
  ];
}

function fitSharp(img) {
  const apply = () => {
    if (!img.naturalWidth) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w = img.naturalWidth / dpr;
    const h = img.naturalHeight / dpr;
    img.style.width = "auto";
    img.style.height = "auto";
    img.style.maxWidth = `min(100%, ${w}px)`;
    img.style.maxHeight = `min(calc(100dvh - 8.5rem), ${h}px)`;
    img.style.objectFit = "contain";
  };
  if (img.complete && img.naturalWidth) apply();
  else img.addEventListener("load", apply, { once: true });
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function renderRail(currentId) {
  rail.replaceChildren();
  site.seasons.forEach((season) => {
    const link = document.createElement("a");
    link.href = `#/${season.id}`;
    link.className = "rail-link";
    link.textContent = season.name;
    link.setAttribute("aria-label", `看${season.name}`);
    if (season.id === currentId) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "location");
    }
    rail.append(link);
  });
}

function markSlide(index) {
  if (!pager || !frameCount) return;
  const next = Math.min(frameCount, Math.max(1, index + 1));
  pager.textContent = `${pad(next)}  /  ${pad(frameCount)}`;
}

function watchSlides() {
  watch?.disconnect();
  watch = new IntersectionObserver(
    (entries) => {
      const best = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!best) return;
      markSlide([...gallery.children].indexOf(best.target));
    },
    { root: gallery, threshold: [0.55, 0.75] }
  );
  [...gallery.children].forEach((slide) => watch.observe(slide));
}

function renderGallery(season) {
  const frames = framesOf(season);
  frameCount = frames.length;
  gallery.replaceChildren();
  frames.forEach((frame, index) => {
    const slide = document.createElement("section");
    slide.className = "slide";
    slide.setAttribute("aria-label", `${season.name} ${index + 1}`);

    const figure = document.createElement("figure");
    figure.className = "slide-figure";

    const img = document.createElement("img");
    img.className = "slide-photo";
    img.src = frame.src;
    img.alt = frame.alt || "";
    img.decoding = "async";
    if (index === 0) img.fetchPriority = "high";
    else img.loading = "lazy";
    fitSharp(img);

    const caption = document.createElement("figcaption");
    caption.className = "slide-caption";
    caption.textContent = frame.caption || "";

    figure.append(img, caption);
    slide.append(figure);
    gallery.append(slide);
  });
  gallery.scrollLeft = 0;
  markSlide(0);
  watchSlides();
  document.title = `${site.title} — ${season.name}`;
}

function seasonFromHash() {
  const id = decodeURIComponent(location.hash.replace(/^#\/?/, "").trim());
  if (!id || id === "seasons") return null;
  return site.seasons.find((season) => season.id === id) ?? null;
}

function show(season) {
  const open = Boolean(season);
  picker.hidden = open;
  gallery.hidden = !open;
  rail.hidden = !open;
  back.hidden = !open;
  pager.hidden = !open;
  hint.hidden = !open;
  document.body.classList.toggle("is-gallery", open);
  if (!open) {
    document.title = site.title;
    gallery.replaceChildren();
    frameCount = 0;
    return;
  }
  renderRail(season.id);
  renderGallery(season);
}

function sync() {
  show(seasonFromHash());
}

gallery.addEventListener(
  "wheel",
  (event) => {
    if (gallery.hidden) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    gallery.scrollLeft += event.deltaY;
    event.preventDefault();
  },
  { passive: false }
);

window.addEventListener("hashchange", sync);
window.addEventListener("resize", () => {
  gallery.querySelectorAll(".slide-photo").forEach(fitSharp);
});

window.addEventListener("keydown", (event) => {
  if (gallery.hidden) return;
  if (event.key === "Escape") {
    location.hash = "#/";
    return;
  }
  const width = gallery.clientWidth || 1;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    gallery.scrollTo({ left: gallery.scrollLeft + width, behavior: "smooth" });
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    gallery.scrollTo({ left: gallery.scrollLeft - width, behavior: "smooth" });
  }
});

sync();
