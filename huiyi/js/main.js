import { site } from "./seasons.js";

const coversEl = document.querySelector("#covers");
const railEl = document.querySelector("#rail");
const albumEl = document.querySelector("#album");
const pagerEl = document.querySelector("#pager");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const numerals = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

let lastSeasonId = site.seasons[0].id;
let currentIndex = 0;
let flatFrame = 0;

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function frameCount(n) {
  return n <= 10 ? `${numerals[n]}幀` : `${n} 幀`;
}

function render() {
  site.seasons.forEach((season, index) => {
    const section = el("section", "cover");
    section.id = `cover-${season.id}`;
    section.dataset.season = season.id;
    section.style.backgroundColor = season.tone;
    section.setAttribute("aria-labelledby", `heading-${season.id}`);

    const photo = el("img", "cover-photo");
    photo.src = season.cover;
    photo.alt = "";
    photo.style.objectPosition = season.coverPosition;
    photo.decoding = "async";
    if (index === 0) photo.fetchPriority = "high";
    section.append(photo, el("div", "scrim"));

    const copy = el("div", "cover-copy");
    const nameLink = el("a", "season-link");
    nameLink.href = `#/${season.id}`;
    nameLink.setAttribute("aria-label", `進入${season.name}`);
    const heading = el("h2", "season-name", season.name);
    heading.id = `heading-${season.id}`;
    nameLink.append(heading);

    const enter = el("a", "enter");
    enter.href = `#/${season.id}`;
    enter.append(el("span", null, "進入這個季節"), el("span", "enter-line"));

    copy.append(nameLink, el("p", "kicker", season.kicker), el("p", "line", season.line), enter);

    const inner = el("div", "cover-inner");
    inner.append(copy);
    section.append(inner);
    coversEl.append(section);

    const railLink = el("button", "rail-link", season.name);
    railLink.type = "button";
    railLink.setAttribute("aria-label", `前往${season.name}`);
    railLink.addEventListener("click", () => {
      if (document.body.classList.contains("is-album")) return;
      goTo(index);
    });
    railEl.append(railLink);
  });
}

function coverScrollTop(section) {
  const delta = section.getBoundingClientRect().top - coversEl.getBoundingClientRect().top;
  return coversEl.scrollTop + delta;
}

function easeCoversTo(top) {
  cancelAnimationFrame(flatFrame);
  const from = coversEl.scrollTop;
  if (reduced || Math.abs(top - from) < 2) {
    coversEl.classList.remove("is-easing");
    coversEl.scrollTop = top;
    return;
  }
  const seasons = Math.abs(top - from) / Math.max(1, coversEl.clientHeight);
  const duration = Math.round(540 + Math.min(200, seasons * 70));
  const start = performance.now();
  coversEl.classList.add("is-easing");
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    coversEl.scrollTop = from + (top - from) * easeInOutCubic(t);
    if (t < 1) flatFrame = requestAnimationFrame(step);
    else coversEl.classList.remove("is-easing");
  };
  flatFrame = requestAnimationFrame(step);
}

function goTo(index) {
  if (document.body.classList.contains("is-3d")) {
    dollyTo(index);
    return;
  }
  const section = coversEl.querySelectorAll(".cover")[index];
  if (!section) return;
  easeCoversTo(coverScrollTop(section));
}

function markCurrent(index) {
  currentIndex = index;
  coversEl.querySelectorAll(".cover").forEach((section, i) => {
    section.classList.toggle("is-current", i === index);
  });
  railEl.querySelectorAll(".rail-link").forEach((link, i) => {
    const on = i === index;
    link.classList.toggle("is-current", on);
    if (on) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  document.body.classList.toggle("has-scrolled", index > 0);
  const season = site.seasons[index];
  if (pagerEl && season) pagerEl.textContent = `${season.index}  /  ${pad(site.seasons.length)}`;
}

function watchCovers() {
  const observer = new IntersectionObserver(
    (entries) => {
      const best = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!best) return;
      const index = [...coversEl.querySelectorAll(".cover")].indexOf(best.target);
      if (index >= 0) markCurrent(index);
    },
    { root: coversEl, threshold: 0.6 }
  );
  coversEl.querySelectorAll(".cover").forEach((section) => observer.observe(section));
}

function seasonFromHash() {
  const id = decodeURIComponent(location.hash.replace(/^#\/?/, "").trim());
  if (!id || id === "seasons") return null;
  return site.seasons.find((season) => season.id === id) ?? null;
}

function renderAlbum(season) {
  const total = pad(site.seasons.length);
  albumEl.dataset.season = season.id;
  albumEl.replaceChildren();

  const back = el("a", "back");
  back.href = "#/";
  back.append(el("span", "back-arrow", "←"), el("span", null, "返回四季"));

  const brand = el("p", "album-brand");
  brand.append(el("span", "album-title", site.title));

  const bar = el("header", "album-bar");
  bar.append(back, brand);

  const hero = el("div", "album-hero");
  const heading = el("h2", "album-name", season.name);
  hero.append(
    el("p", "eyebrow", `${season.index}  /  ${total}`),
    heading,
    el("p", "kicker", season.kicker),
    el("p", "line", season.line),
    el("p", "frame-count", frameCount(season.photos.length))
  );

  const frames = el("div", "frames");
  season.photos.forEach((photo, index) => {
    const img = el("img");
    img.src = photo.src;
    img.alt = photo.caption;
    img.style.objectPosition = photo.position || "center";
    img.decoding = "async";
    img.loading = "lazy";

    const caption = el("figcaption", "caption");
    caption.append(el("span", "cap-num", pad(index + 1)), el("span", null, photo.caption));

    const figure = el("figure", "frame");
    figure.append(img, caption);
    frames.append(figure);
  });

  const note = el("footer", "endnote");
  note.append(
    el("p", "endnote-title", "我們的照片"),
    el("p", null, "這十七張是自己的。四季只是把它們分開來放。")
  );

  albumEl.append(bar, hero, frames, note);
}

function openAlbum(season) {
  lastSeasonId = season.id;
  renderAlbum(season);
  albumEl.tabIndex = -1;
  albumEl.classList.add("is-open");
  albumEl.inert = false;
  coversEl.inert = true;
  document.body.classList.add("is-album");
  albumEl.scrollTop = 0;
  document.title = `${site.title} — ${season.name}`;
  document.getElementById(`cover-${season.id}`)?.scrollIntoView({
    block: "start",
    behavior: "instant",
  });
  albumEl.focus({ preventScroll: true });
}

function closeAlbum() {
  albumEl.classList.remove("is-open");
  albumEl.inert = true;
  coversEl.inert = false;
  document.body.classList.remove("is-album");
  document.title = site.title;
  if (document.body.classList.contains("is-3d")) resetTilt();
  document.getElementById(`cover-${lastSeasonId}`)?.scrollIntoView({
    block: "start",
    behavior: "instant",
  });
  const index = site.seasons.findIndex((season) => season.id === lastSeasonId);
  if (index >= 0) markCurrent(index);
}

function sync() {
  const season = seasonFromHash();
  if (season) openAlbum(season);
  else closeAlbum();
}

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (document.body.classList.contains("is-album")) {
    if (event.key === "Escape") {
      event.preventDefault();
      location.hash = "#/";
    }
    return;
  }

  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if ((tag === "A" || tag === "BUTTON") && (event.key === " " || event.key === "Enter")) return;

  if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
    event.preventDefault();
    goTo(Math.min(site.seasons.length - 1, currentIndex + 1));
  } else if (event.key === "ArrowUp" || event.key === "PageUp") {
    event.preventDefault();
    goTo(Math.max(0, currentIndex - 1));
  } else if (event.key === "Home") {
    event.preventDefault();
    goTo(0);
  } else if (event.key === "End") {
    event.preventDefault();
    goTo(site.seasons.length - 1);
  }
}

document.querySelector(".brand")?.addEventListener("click", (event) => {
  const home = location.hash === "" || location.hash === "#" || location.hash === "#/";
  if (!home) return;
  event.preventDefault();
  if (!document.body.classList.contains("is-album")) goTo(0);
});

render();
albumEl.inert = true;
watchCovers();
markCurrent(0);
window.addEventListener("hashchange", sync);
window.addEventListener("keydown", onKey);
sync();

const sceneEl = document.querySelector("#scene");
const hintEl = document.querySelector("#hint");
const versionSwitch = document.querySelector(".version-switch");

let worldEl = null;
let dolly = 0;
let dollyTarget = 0;
let dollyVelocity = 0;
let tilt = 32;
let tiltFrom = 32;
let tiltTo = 32;
let tiltStart = 0;
let tiltMs = 0;
let jump = null;
let raf = 0;
let built = false;
let entering = false;
let pointerY = null;
let pointerMoved = 0;
let dragging = false;
let lastDrag = 0;

function stepPx() {
  const plane = worldEl?.querySelector(".plane");
  const factor = window.matchMedia("(max-width: 760px)").matches ? 0.40 : 0.88;
  if (!plane) return window.innerHeight * factor;
  return plane.offsetHeight * factor;
}

function clampDolly(value) {
  const max = (site.seasons.length - 1) * stepPx();
  return Math.min(max, Math.max(0, value));
}

function dollyTo(index) {
  const next = Math.min(site.seasons.length - 1, Math.max(0, index));
  const dest = next * stepPx();
  dollyVelocity = 0;
  if (reduced || Math.abs(dest - dolly) < 1) {
    jump = null;
    dolly = dollyTarget = dest;
    applyPose();
    return;
  }
  const seasons = Math.abs(dest - dolly) / Math.max(1, stepPx());
  const duration = Math.round(540 + Math.min(200, seasons * 70));
  jump = { from: dolly, to: dest, start: performance.now(), duration };
  dollyTarget = dest;
}

function easeTilt(to, duration = 640) {
  if (reduced || Math.abs(to - tilt) < 0.2) {
    tilt = tiltFrom = tiltTo = to;
    tiltMs = 0;
    return;
  }
  tiltFrom = tilt;
  tiltTo = to;
  tiltStart = performance.now();
  tiltMs = duration;
}

function cancelJump() {
  if (!jump) return;
  jump = null;
  dollyTarget = dolly;
  dollyVelocity = 0;
}

function pushTarget(delta) {
  const step = stepPx();
  const maxLead = step * 0.46;
  let next = dollyTarget + delta;
  const lead = next - dolly;
  if (lead > maxLead) next = dolly + maxLead;
  else if (lead < -maxLead) next = dolly - maxLead;
  dollyTarget = clampDolly(next);
}

function wheelImpulse(event) {
  const step = stepPx();
  const dy = event.deltaY;
  if (event.deltaMode === 1) {
    const lines = Math.max(-3, Math.min(3, dy));
    return lines * step * 0.16;
  }
  if (event.deltaMode === 2) return Math.sign(dy || 1) * step * 0.55;
  if (Math.abs(dy) >= 50) {
    const notches = Math.max(-2, Math.min(2, dy / 100));
    return notches * step * 0.2;
  }
  return dy * 0.34;
}

function resetTilt() {
  easeTilt(32, 640);
}

function ensureScene() {
  if (built) return;
  built = true;
  worldEl = el("div", "world");
  site.seasons.forEach((season, index) => {
    const plane = el("a", "plane");
    plane.href = `#/${season.id}`;
    plane.dataset.index = String(index);
    plane.style.setProperty("--i", String(index));
    plane.setAttribute("aria-label", `進入${season.name}`);

    const img = el("img", "plane-photo");
    img.src = season.cover;
    img.alt = "";
    img.decoding = "async";
    if (index === 0) img.fetchPriority = "high";
    const fitPlane = () => {
      if (!img.naturalWidth) return;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      img.style.width = "auto";
      img.style.height = "auto";
      img.style.maxWidth = `min(100%, ${img.naturalWidth / dpr}px)`;
      img.style.maxHeight = `min(100%, ${img.naturalHeight / dpr}px)`;
      img.style.objectFit = "contain";
      if (window.matchMedia("(min-width: 761px)").matches) {
        const cardH = plane.offsetHeight;
        const ratio = img.naturalWidth / img.naturalHeight;
        plane.style.width = `${Math.round(cardH * ratio)}px`;
      } else {
        plane.style.width = "";
      }
    };
    if (img.complete) fitPlane();
    else img.addEventListener("load", fitPlane, { once: true });

    const copy = el("div", "plane-copy");
    copy.append(
      el("span", "plane-index", season.index),
      el("h2", "plane-name", season.name),
      el("p", "plane-kicker", season.kicker)
    );
    plane.append(img, el("div", "plane-scrim"), copy);
    plane.addEventListener("click", (event) => {
      if (pointerMoved > 8) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      enterSeason(season, index);
    });
    worldEl.append(plane);
  });
  sceneEl.append(worldEl);
  sceneEl.hidden = false;
}

function applyPose() {
  if (!worldEl) return;
  const deskScale = window.matchMedia("(max-width: 760px)").matches ? 1 : 0.66;
  worldEl.style.transform = `rotateX(${tilt}deg) translateY(${dolly}px) scale(${deskScale})`;
  const step = stepPx();
  worldEl.querySelectorAll(".plane").forEach((plane, index) => {
    const offset = index * step - dolly;
    const passed = offset < -step * 0.42;
    const fade = passed ? Math.max(0, 1 - (-offset - step * 0.42) / (step * 0.55)) : 1;
    plane.style.opacity = String(fade);
    plane.style.pointerEvents = fade < 0.15 ? "none" : "auto";
  });
  if (!document.body.classList.contains("is-album") && !entering) {
    const index = Math.min(site.seasons.length - 1, Math.max(0, Math.round(dolly / step)));
    if (index !== currentIndex) markCurrent(index);
  }
}

function tick(now) {
  if (!document.body.classList.contains("is-3d")) return;
  now = now || performance.now();
  if (jump) {
    const t = Math.min(1, (now - jump.start) / jump.duration);
    dolly = jump.from + (jump.to - jump.from) * easeInOutCubic(t);
    if (t >= 1) {
      dolly = dollyTarget = jump.to;
      jump = null;
    }
  } else if (!dragging) {
    const diff = dollyTarget - dolly;
    const desired = diff * 0.062;
    dollyVelocity += (desired - dollyVelocity) * 0.2;
    if (Math.abs(diff) < 0.4 && Math.abs(dollyVelocity) < 0.15) {
      dolly = dollyTarget;
      dollyVelocity = 0;
    } else {
      dolly = clampDolly(dolly + dollyVelocity);
    }
  }
  if (tiltMs) {
    const t = Math.min(1, (now - tiltStart) / tiltMs);
    tilt = tiltFrom + (tiltTo - tiltFrom) * easeOutCubic(t);
    if (t >= 1) {
      tilt = tiltTo;
      tiltMs = 0;
    }
  }
  applyPose();
  raf = requestAnimationFrame(tick);
}

function startTick() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
}

function setMode(on) {
  document.body.classList.toggle("is-3d", on);
  if (on) document.documentElement.dataset.mode = "3d";
  else document.documentElement.removeAttribute("data-mode");
  if (hintEl && on) hintEl.textContent = "向前滑";
  if (on) {
    ensureScene();
    const season = seasonFromHash();
    const hashed = season ? site.seasons.findIndex((item) => item.id === season.id) : -1;
    const index = hashed >= 0 ? hashed : currentIndex;
    jump = null;
    dollyVelocity = 0;
    tiltMs = 0;
    dolly = dollyTarget = index * stepPx();
    tilt = tiltFrom = tiltTo = 32;
    applyPose();
    startTick();
  }
}

function enterSeason(season) {
  location.href = `index.html#/${season.id}`;
}

function onWheel(event) {
  if (!document.body.classList.contains("is-3d")) return;
  if (document.body.classList.contains("is-album")) return;
  event.preventDefault();
  if (jump) cancelJump();
  pushTarget(wheelImpulse(event));
}

function onPointerDown(event) {
  if (!document.body.classList.contains("is-3d")) return;
  if (document.body.classList.contains("is-album")) return;
  if (event.target.closest(".version-switch, .rail, .brand")) return;
  if (jump) cancelJump();
  dragging = true;
  dollyVelocity = 0;
  lastDrag = 0;
  pointerY = event.clientY;
  pointerMoved = 0;
}

function onPointerMove(event) {
  if (pointerY == null) return;
  const dy = pointerY - event.clientY;
  pointerY = event.clientY;
  pointerMoved += Math.abs(dy);
  const delta = dy * 0.72;
  lastDrag = delta;
  pushTarget(delta);
  dolly += (dollyTarget - dolly) * 0.5;
}

function onPointerUp() {
  if (dragging && pointerMoved > 8) {
    const step = stepPx();
    const coast = Math.max(-step * 0.38, Math.min(step * 0.38, lastDrag * 8));
    pushTarget(coast);
  }
  dragging = false;
  pointerY = null;
  window.setTimeout(() => {
    pointerMoved = 0;
  }, 40);
}

function init3d() {
  if (versionSwitch) {
    const base = versionSwitch.getAttribute("href").split("#")[0];
    const syncSwitch = () => {
      versionSwitch.href = base + (location.hash || "");
    };
    syncSwitch();
    window.addEventListener("hashchange", syncSwitch);
  }
  coversEl?.addEventListener(
    "wheel",
    () => {
      if (document.body.classList.contains("is-3d")) return;
      cancelAnimationFrame(flatFrame);
      coversEl.classList.remove("is-easing");
    },
    { passive: true }
  );
  coversEl?.addEventListener(
    "touchstart",
    () => {
      cancelAnimationFrame(flatFrame);
      coversEl.classList.remove("is-easing");
    },
    { passive: true }
  );
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  if (document.documentElement.dataset.mode === "3d") setMode(true);
}

init3d();
