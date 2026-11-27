"use strict";

const icons = {
  brand: '<path d="M12 20 5.5 14a4.1 4.1 0 0 1 6-5.6l.5.5.5-.5a4.1 4.1 0 0 1 6 5.6Z"/><path d="M12 2v3m-1.5-1.5h3m6 1v3m-1.5-1.5h3"/>',
  heart: '<path d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.3 2 .9 2.2-1 2.8 2.8-1 2.2.9 2L23 13v2l-2.4.8-.9 2 1 2.2-2.2 2.2-2.2-1-2 .8L13 24" transform="translate(1.8 -.1) scale(.85)"/><path d="m9.7 19.4-1.8-.7-1.8.8-1.9-1.9.9-1.9-.8-1.7-2-.7v-2.7l2-.7.8-1.7-.9-1.9 1.9-1.9 1.9.9 1.7-.8" />',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20.5 15.8A9 9 0 0 1 8.2 3.5 9 9 0 1 0 20.5 15.8Z"/>',
  "arrow-right": '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  edit: '<path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11Z"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6M4 17l5-5m11 5-5-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5-8 10"/>'
};

const START_YEAR = 2013;
const CURRENT_YEAR = new Date().getFullYear();
const ANNIVERSARY = "2013-12-06";
const YEARS = Array.from({ length: CURRENT_YEAR - START_YEAR + 1 }, (_, index) => CURRENT_YEAR - index);
const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(Date.UTC(2020, index, 1))
);
const SEASONS = { Spring: 3, Summer: 6, Autumn: 9, Winter: 12 };
const MAX_PHOTOS = 6;
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

const $ = (selector) => document.querySelector(selector);
const reader = $("#reader-dialog");
const editor = $("#editor-dialog");
const settings = $("#settings-dialog");
const form = $("#memory-form");
const compose = $("#compose-dialog");

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function photo(name) {
  return `assets/${name}.jpg`;
}

function sample(id, title, date, author, story, ...photos) {
  return { id, title, date, author, story, photos: photos.map(photo), sample: true };
}

function initialState() {
  const memories = [
    { id: "our-beginning", title: "Where it all began", date: { mode: "day", value: ANNIVERSARY }, author: "Sajid & Flaka", story: "The day we met and got together.", photos: [photo("december")], sample: false },
    sample("slow", "A little slower by the lake", { mode: "day", value: "2026-09-13" }, "Flaka", "The light went soft, the boats came in, and we decided dinner could wait a little longer.", "lake-como", "ferry"),
    sample("coffee", "Coffee in the sun", { mode: "month", year: 2026, month: 5 }, "Sajid", "We found the little table by the window and stayed for a second cup.", "coffee"),
    sample("coast", "The long way back", { mode: "month", year: 2026, month: 3 }, "Flaka", "We took the coastal path home. Windy, cold, and worth it.", "coast"),
    sample("ferry", "The last ferry", { mode: "season", year: 2025, season: "Summer" }, "Sajid", "The sky had already gone pink by the time we made it to the crossing.", "ferry"),
    sample("chairs", "Two chairs in the sun", { mode: "season", year: 2024, season: "Spring" }, "Flaka", "We brought the chairs outside and spent an entire afternoon talking.", "garden"),
    sample("rain", "A rainy evening out", { mode: "month", year: 2022, month: 12 }, "Sajid", "We stopped under the lights to wait for the rain to pass.", "december"),
    sample("window", "The table by the window", { mode: "year", year: 2019 }, "Flaka", "Somehow, we always ended up at the same little spot.", "coffee"),
    sample("summer", "A summer by the sea", { mode: "season", year: 2016, season: "Summer" }, "Flaka", "The sand was still warm when we headed back along the path.", "coast", "ferry"),
    sample("harbour", "Along the harbour", { mode: "month", year: 2014, month: 8 }, "Sajid", "We watched the boats and made plans for the next time.", "lake-como")
  ];
  return { memories, anniversary: ANNIVERSARY, author: "Sajid" };
}

let state = initialState();
let database;
let selectedMemory = null;
let editingId = null;
let draftPhotos = [];
let dateDrafts;
let activePrecision;
let busy = false;
let photoTask = null;
let letterDraft = false;
let toastTimer;

function connectDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("evermore-journal", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("vault");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Vault storage is busy"));
  });
}

function storedState() {
  return new Promise((resolve, reject) => {
    const request = database.transaction("vault").objectStore("vault").get("local-vault");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function persist(update) {
  if (!database) throw new Error("Storage unavailable");
  state = await new Promise((resolve, reject) => {
    const transaction = database.transaction("vault", "readwrite");
    const vault = transaction.objectStore("vault");
    const request = vault.get("local-vault");
    let next;
    request.onsuccess = () => {
      next = update(request.result ?? state);
      vault.put(next, "local-vault");
    };
    transaction.oncomplete = () => resolve(next);
    transaction.onabort = () => reject(transaction.error);
  });
}

function dateParts(date) {
  if (date.mode === "day") return date.value.split("-").map(Number);
  return [
    date.year,
    date.mode === "season" ? SEASONS[date.season] : date.month ?? 0,
    0
  ];
}

function dateLabel(date) {
  const [yearNumber, month, day] = dateParts(date);
  if (date.mode === "day") return `${day} ${MONTHS[month - 1]} ${yearNumber}`;
  if (date.mode === "month") return `${MONTHS[month - 1]} ${yearNumber}`;
  if (date.mode === "season") return `${date.season} ${yearNumber}`;
  return String(yearNumber);
}

function sortValue(memory) {
  const [y, m, d] = dateParts(memory.date);
  return y * 10000 + m * 100 + d;
}

function countLabel(count) {
  return count === 1 ? "1 memory" : `${count} memories`;
}

function withIcon(node, name) {
  node.innerHTML = icon(name);
  return node;
}

function imageSource(src) {
  return src === "assets/lake.jpg" ? "assets/lake-como.jpg" : src;
}

function displayImage(src, className = "", loading = "eager") {
  const img = element("img", className);
  // Keep the original sample path usable for entries saved in the earlier beta.
  img.src = imageSource(src);
  img.alt = "";
  img.loading = loading;
  img.draggable = false;
  return img;
}

function memoryPhotos(memory) {
  return memory.sample && memory.id === "coffee" ? [] : memory.photos;
}

function memoryKind(memory) {
  return memoryPhotos(memory).length ? "photo" : "letter";
}

let filter = "all";
let clockFrame = 0;
let clockStart = new Date();
let calendarDuration = [];
let lastClockDay = "";
let previousParts = [];
const clockDigits = [...document.querySelectorAll("[data-clock]")];
const dayMs = 86_400_000;

function carousel(track, onSelect) {
  let index = -1;
  let stride = 0;
  let frame = 0;
  let styled = new Set();

  function paint(position) {
    if (motion.matches) return;
    const closest = Math.round(position);
    const nearby = new Set();
    for (const offset of [-1, 0, 1]) {
      const slide = track.children[closest + offset];
      if (!slide) continue;
      const surface = slide.firstElementChild;
      const delta = Math.max(-1, Math.min(1, closest + offset - position));
      const distance = Math.abs(delta);
      surface.style.setProperty("--pull", `${delta * -9}px`);
      surface.style.setProperty("--lift", `${distance * 11}px`);
      surface.style.setProperty("--settle", String(1 - distance * .045));
      surface.style.setProperty("--presence", String(1 - distance * .22));
      nearby.add(surface);
    }
    for (const surface of styled) {
      if (!nearby.has(surface)) surface.removeAttribute("style");
    }
    styled = nearby;
  }

  function select(next, force = false) {
    if (!track.children[next] || (!force && next === index)) return;
    const previous = track.children[index];
    if (!force && previous) {
      if (previous.contains(document.activeElement)) track.focus({ preventScroll: true });
      previous.inert = true;
    }
    index = next;
    track.children[index].inert = false;
    for (const offset of [-1, 0, 1]) {
      const image = track.children[index + offset]?.querySelector("img");
      if (image) image.loading = "eager";
    }
    onSelect(index, track.children.length);
  }

  function readPosition() {
    frame = 0;
    if (!stride) return;
    const position = Math.max(0, Math.min(track.children.length - 1, track.scrollLeft / stride));
    paint(position);
    select(Math.round(position));
  }

  function move(to, animate = true) {
    if (!track.children[to]) return;
    if (animate && !motion.matches && stride && track.clientWidth) {
      track.scrollTo({ left: to * stride, behavior: "smooth" });
      return;
    }
    track.scrollTo({ left: to * stride, behavior: "instant" });
    select(to);
    paint(to);
  }

  function measure() {
    if (!track.clientWidth) return;
    const first = track.children[0];
    const second = track.children[1];
    const nextStride = second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
    if (nextStride === stride) return;
    stride = nextStride;
    move(index, false);
  }

  new ResizeObserver(measure).observe(track);
  track.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(readPosition);
  }, { passive: true });
  track.addEventListener("keydown", (event) => {
    const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!offset || event.metaKey || event.altKey || event.ctrlKey) return;
    event.preventDefault();
    move(index + offset);
  });
  return {
    move,
    step: (amount) => move(index + amount),
    reset(to = 0) {
      index = -1;
      stride = 0;
      styled.clear();
      for (const slide of track.children) slide.inert = true;
      measure();
      if (track.children[to]) move(to, false);
      else onSelect(-1, 0);
    }
  };
}

function updateCarouselControls(prefix, index, total, status) {
  const controls = $(`.${prefix}-controls`);
  controls.hidden = total < 2;
  controls.firstElementChild.disabled = index <= 0;
  controls.lastElementChild.disabled = index >= total - 1;
  status.textContent = total ? `${index + 1} of ${total}` : "";
}

const timeline = $("#memory-timeline");
const homeTrack = $("#home-photos");
const memoryCarousel = carousel(timeline, (index, total) => {
  updateCarouselControls("timeline", index, total, $("#memory-position"));
});
const homeCarousel = carousel(homeTrack, (index, total) => {
  updateCarouselControls("home", index, total, $("#home-photo-position"));
});

function slideChoice(group, buttons, value, attribute) {
  buttons.forEach((button, index) => {
    const isSelected = button.dataset[attribute] === value;
    button.setAttribute("aria-pressed", String(isSelected));
    if (isSelected) group.style.setProperty("--choice", index);
  });
}

function renderTimeline(targetId, animateFrom) {
  const picker = $("#year-jump");
  const visible = [...state.memories].sort((a, b) => sortValue(b) - sortValue(a))
    .filter((memory) => filter === "all" || memoryKind(memory) === filter);
  const years = new Set(visible.map((memory) => dateParts(memory.date)[0]));
  picker.replaceChildren(new Option("Choose a year", ""), ...[...years].map((year) => new Option(year, year)));
  picker.disabled = !years.size;

  const empty = $("#timeline-empty");
  empty.hidden = Boolean(visible.length);
  timeline.hidden = !visible.length;
  if (!visible.length) {
    const titles = { all: "Our story is waiting", photo: "A picture worth keeping?", letter: "Put a little love into words" };
    const add = element("button", "primary", "Add a memory");
    add.type = "button";
    add.dataset.action = "add";
    empty.replaceChildren(element("h2", "", titles[filter]), add);
  }
  timeline.replaceChildren(...visible.map(renderMemory));
  memoryCarousel.reset(Math.max(0, visible.findIndex(({ id }) => id === targetId)));
  slideChoice($("#memory-filters"), [...document.querySelectorAll("[data-filter]")], filter, "filter");
  if (animateFrom && !motion.matches && visible.length) {
    timeline.getAnimations().forEach((animation) => animation.cancel());
    timeline.animate([
      { opacity: .5, transform: `translateX(${animateFrom * 20}px)` },
      { opacity: 1, transform: "none" }
    ], { duration: 310, easing: "cubic-bezier(.22,1,.36,1)" });
  }
}

function refreshTogetherPhotos() {
  const ordered = [...state.memories].sort((a, b) => {
    if (a.id === "our-beginning") return -1;
    if (b.id === "our-beginning") return 1;
    return sortValue(b) - sortValue(a);
  });
  const seen = new Set();
  const slides = [];
  for (const memory of ordered) {
    for (const src of memoryPhotos(memory)) {
      if (seen.has(imageSource(src))) continue;
      seen.add(imageSource(src));
      const slide = element("figure", "home-frame");
      const print = element("div", "home-print motion-surface");
      const image = displayImage(src, "", "lazy");
      image.alt = memory.title;
      print.append(image, element("span", "home-caption", memory.sample ? memory.title + " · Sample" : memory.title));
      slide.append(print);
      slides.push(slide);
    }
  }
  if (!slides.length) {
    const slide = element("div", "home-frame");
    const print = element("div", "home-print home-placeholder motion-surface");
    print.append(withIcon(element("span"), "heart"), element("p", "", "Our photos go here"));
    slide.append(print);
    slides.push(slide);
  }
  homeTrack.replaceChildren(...slides);
  homeCarousel.reset();
}

function renderMemory(memory) {
  const card = element("article", "timeline-entry");
  card.dataset.memoryId = memory.id;
  card.dataset.year = dateParts(memory.date)[0];
  card.setAttribute("aria-label", memory.title);
  const surface = element("div", "memory-surface motion-surface");
  const button = element("button", "memory-card");
  button.type = "button";
  button.dataset.readMemory = memory.id;
  const photos = memoryPhotos(memory);
  const cover = element("span", photos.length ? "memory-art" : "memory-art letter-art");
  if (photos.length) cover.append(displayImage(photos[0], "memory-photo", "lazy"));
  else cover.append(withIcon(element("span", "letter-mark"), "letter"));
  const badge = element("span", "memory-badge");
  badge.append(withIcon(element("span"), photos.length ? "image" : "letter"));
  badge.append(document.createTextNode(photos.length ? String(photos.length) : "Letter"));
  cover.append(badge);

  const text = element("span", "memory-text");
  const time = element("time", "memory-date", dateLabel(memory.date));
  if (memory.date.mode === "day") time.dateTime = memory.date.value;
  text.append(time, element("strong", "memory-title", memory.title));
  const place = placeFor(memory);
  if (place) text.append(element("span", "memory-place", place.name));
  text.append(element("span", "memory-byline", memory.sample ? memory.author + " · Sample" : memory.author));
  button.append(cover, text, withIcon(element("span", "memory-open"), "arrow-right"));
  surface.append(button);
  if (memory.story) {
    const story = element("p", "inline-story", memory.story);
    surface.append(story);
  }
  card.append(surface);
  return card;
}

function refreshHome() {
  const [year, month, day] = state.anniversary.split("-").map(Number);
  clockStart = new Date(year, month - 1, day);
  lastClockDay = "";
  const date = $(".anniversary-date");
  date.dateTime = state.anniversary;
  date.textContent = dateLabel({ mode: "day", value: state.anniversary });
  refreshTogetherPhotos();
  updateClock();
}

function updateClock() {
  const now = new Date();
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const today = year + "-" + month + "-" + day;
  const elapsed = now >= clockStart;
  if (today !== lastClockDay) {
    lastClockDay = today;
    const start = civilDate(clockStart.getFullYear(), clockStart.getMonth(), clockStart.getDate());
    calendarDuration = togetherDuration(start, civilDate(year, month, day)) ?? [0, 0, 0];
    const summary = calendarDuration.map((value, index) => {
      const unit = ["year", "month", "day"][index];
      return value + " " + unit + (value === 1 ? "" : "s");
    }).join(", ");
    $("#timer-summary").textContent = elapsed ? "Together for " + summary : "Our anniversary is still ahead.";
    $("#home-title").innerHTML = elapsed ? "Together <em>for</em>" : "Together <em>in</em>";
  }
  let values;
  if (elapsed) {
    values = [...calendarDuration, now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds()];
  } else {
    const remaining = clockStart - now;
    values = [0, 0, Math.floor(remaining / dayMs), Math.floor(remaining / 3_600_000) % 24,
      Math.floor(remaining / 60_000) % 60, Math.floor(remaining / 1000) % 60, remaining % 1000];
  }
  clockDigits.forEach((digit, index) => {
    if (previousParts[index] !== values[index]) digit.textContent = String(values[index]).padStart(index === 6 ? 3 : 2, "0");
  });
  previousParts = values;
}

function syncClock() {
  cancelAnimationFrame(clockFrame);
  if ($("#app-shell").hidden || $("#home").hidden || document.hidden) return;
  let lastUpdate = -Infinity;
  function tick(frameTime) {
    if (frameTime - lastUpdate >= 30) {
      updateClock();
      lastUpdate = frameTime;
    }
    clockFrame = requestAnimationFrame(tick);
  }
  clockFrame = requestAnimationFrame(tick);
}

function showCurrentPage(focus = false) {
  const showMemories = location.hash === "#memories";
  $("#home").hidden = showMemories;
  $("#memories").hidden = !showMemories;
  if (focus) {
    window.scrollTo(0, 0);
    $(showMemories ? "#timeline-title" : "#home-title").focus({ preventScroll: true });
  }
  syncClock();
}

window.addEventListener("hashchange", () => showCurrentPage(true));
document.addEventListener("visibilitychange", syncClock);
$("#year-jump").addEventListener("change", (event) => {
  const index = [...timeline.children].findIndex((card) => card.dataset.year === event.target.value);
  if (index >= 0) {
    memoryCarousel.move(index, false);
    timeline.focus({ preventScroll: true });
  }
  event.target.value = "";
});

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let preferredTheme;
try { preferredTheme = localStorage.getItem("all-our-days-theme"); } catch {}
function applyTheme() {
  const theme = preferredTheme ?? (systemTheme.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  const toggle = $("#theme-toggle");
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
  withIcon(toggle, theme === "dark" ? "sun" : "moon");
  $('meta[name="theme-color"]').content = theme === "dark" ? "#20181d" : "#f7f2ee";
}
systemTheme.addEventListener("change", applyTheme);
$("#theme-toggle").addEventListener("click", () => {
  preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("all-our-days-theme", preferredTheme); } catch {}
  applyTheme();
});

function openMemory(id) {
  const memory = state.memories.find((entry) => entry.id === id);
  if (!memory) return;
  selectedMemory = memory;
  const photos = memoryPhotos(memory);
  const hasIllustration = photos.some((src) => src.startsWith("assets/"));
  const note = memory.sample ? " · Sample memory" : hasIllustration ? " · Illustrative photo" : "";
  const place = placeFor(memory);
  $("#memory-date").textContent = dateLabel(memory.date) + (place ? " · " + place.name : "") + note;
  $("#memory-title").textContent = memory.title;
  $("#memory-story").textContent = memory.story;
  $("#memory-story").hidden = !memory.story;
  $("#memory-author").textContent = "Added by " + memory.author;
  const media = $("#reader-media");
  media.replaceChildren();
  reader.classList.toggle("letter-reader", !photos.length);
  if (photos.length) renderGallery(media, memory, photos);
  reader.showModal();
  reader.scrollTop = 0;
}

function renderGallery(media, memory, photos) {
  const track = element("div", "photo-track");
  track.tabIndex = 0;
  track.setAttribute("role", "region");
  track.setAttribute("aria-label", "Memory photos");
  photos.forEach((src, index) => {
    const frame = element("div", "gallery-frame");
    const image = displayImage(src);
    image.alt = "Photo " + (index + 1) + " for " + memory.title;
    frame.append(image);
    track.append(frame);
  });
  media.append(track);

  const controls = element("div", "gallery-controls");
  const previous = withIcon(element("button", "icon-button"), "chevron-left");
  const next = withIcon(element("button", "icon-button"), "chevron-right");
  for (const [button, label] of [[previous, "Previous photo"], [next, "Next photo"]]) {
    button.type = "button";
    button.setAttribute("aria-label", label);
  }
  const position = element("span", "gallery-position");
  position.setAttribute("aria-live", "polite");
  const strip = element("div", "gallery-strip");
  const thumbnails = photos.map((src, index) => {
    const thumbnail = element("button", "gallery-thumb");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", "Show photo " + (index + 1));
    thumbnail.append(displayImage(src, "", "lazy"));
    thumbnail.addEventListener("click", () => goTo(index));
    strip.append(thumbnail);
    return thumbnail;
  });
  let activePhoto = -1;
  function select(index) {
    if (index === activePhoto || !thumbnails[index]) return;
    activePhoto = index;
    position.textContent = (index + 1) + " / " + photos.length;
    previous.disabled = index === 0;
    next.disabled = index === photos.length - 1;
    thumbnails.forEach((thumbnail, number) => thumbnail.setAttribute("aria-current", String(index === number)));
  }

  function goTo(index, animate = true) {
    if (!thumbnails[index]) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: animate && !motion.matches ? "smooth" : "instant" });
  }

  track.addEventListener("scroll", () => {
    if (track.clientWidth) select(Math.round(track.scrollLeft / track.clientWidth));
  }, { passive: true });
  track.addEventListener("keydown", (event) => {
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!direction) return;
    event.preventDefault();
    goTo(activePhoto + direction);
  });
  previous.addEventListener("click", () => goTo(activePhoto - 1));
  next.addEventListener("click", () => goTo(activePhoto + 1));
  let viewportWidth = 0;
  const resize = new ResizeObserver(() => {
    const width = track.clientWidth;
    if (width && width !== viewportWidth) goTo(activePhoto, false);
    viewportWidth = width;
  });
  resize.observe(track);
  reader.addEventListener("close", () => resize.disconnect(), { once: true });
  controls.append(previous, position, next);
  controls.hidden = photos.length === 1;
  strip.hidden = photos.length === 1;
  media.append(controls, strip);
  select(0);
}

function nowDate() {
  const today = new Date();
  return [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

function selectable(label, value, entries) {
  const select = element("select");
  select.setAttribute("aria-label", label);
  for (const [key, name] of entries) select.append(new Option(name, key));
  select.value = value;
  return select;
}

function renderDateFields(date) {
  const fields = $("#date-fields");
  fields.replaceChildren();
  if (date.mode === "day") {
    const input = element("input");
    input.type = "date";
    input.setAttribute("aria-label", "Exact date");
    input.required = true;
    input.min = `${START_YEAR}-01-01`;
    input.max = `${CURRENT_YEAR}-12-31`;
    input.value = date.value || "";
    fields.append(input);
    return;
  }
  fields.append(selectable("Year", date.year, YEARS.map((y) => [y, y])));
  if (date.mode === "month") fields.append(selectable("Month", date.month || 1, MONTHS.map((month, index) => [index + 1, month])));
  if (date.mode === "season") fields.append(selectable("Season", date.season || "Summer", Object.keys(SEASONS).map((season) => [season, season])));
}

function editorDate(mode) {
  const [first, second] = $("#date-fields").children;
  if (mode === "day") return { mode, value: first.value };
  const date = { mode, year: Number(first.value) };
  if (mode === "month") date.month = Number(second.value);
  if (mode === "season") date.season = second.value;
  return date;
}

function openEditor(memory, format = "photo") {
  editor.classList.remove("slide-over");
  editingId = memory?.id ?? null;
  letterDraft = memory ? memoryKind(memory) === "letter" : format === "letter";
  draftPhotos = memory ? [...memoryPhotos(memory)] : [];
  form.reset();
  $("#editor-heading").textContent = letterDraft
    ? (editingId ? "Edit letter" : "Write a letter")
    : (editingId ? "Edit memory" : "Add a photo memory");
  $("#memory-input-title").value = memory?.title ?? "";
  $("#memory-input-story").value = memory?.story ?? "";
  loadPlaceFields(memory);
  $("#memory-extras").open = false;
  const authorField = $("#memory-input-author");
  authorField.querySelector('option[value="Sajid & Flaka"]')?.remove();
  if (memory?.author === "Sajid & Flaka") authorField.append(new Option(memory.author, memory.author));
  authorField.value = memory?.author ?? state.author;
  $("#delete-memory").hidden = !editingId;
  $("#editor-error").textContent = "";
  const date = memory?.date ?? { mode: "day", value: nowDate() };
  dateDrafts = new Map();
  activePrecision = date.mode;
  form.elements.precision.value = date.mode;
  renderDateFields(date);
  renderEditorFormat();
  editor.showModal();
  editor.scrollTop = 0;
}

function renderEditorFormat() {
  $("#letter-intro").hidden = !letterDraft;
  $("#show-photos").hidden = !letterDraft || !editingId;
  $("#story-label").textContent = letterDraft ? "Your letter" : "Story";
  $("#story-optional").hidden = letterDraft && !editingId;
  $("#memory-input-story").required = letterDraft && !editingId;
  $("#memory-input-story").placeholder = letterDraft ? "Dear…" : "What made it worth keeping?";
  renderDraftPhotos();
}

$("#show-photos").addEventListener("click", () => {
  letterDraft = false;
  $("#editor-heading").textContent = "Edit memory";
  renderEditorFormat();
  $("#photos").focus();
});

function renderDraftPhotos() {
  const container = $("#photo-list");
  container.replaceChildren();
  draftPhotos.forEach((src, index) => {
    const thumb = element("div", "photo-thumb");
    const remove = withIcon(element("button"), "close");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove photo ${index + 1}`);
    remove.addEventListener("click", () => {
      if (photoTask || busy) return;
      draftPhotos.splice(index, 1);
      renderDraftPhotos();
    });
    thumb.append(displayImage(src), remove);
    container.append(thumb);
  });
  $("#photos").parentElement.hidden = letterDraft || draftPhotos.length >= MAX_PHOTOS;
}

async function processPhoto(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1500 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#faf7f0";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", .85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function openSettings() {
  $("#settings-date").min = `${START_YEAR}-01-01`;
  $("#settings-date").max = `${CURRENT_YEAR}-12-31`;
  $("#settings-date").value = state.anniversary;
  $("#settings-author").value = state.author;
  $("#clear-samples").hidden = !state.memories.some((memory) => memory.sample);
  $("#settings-error").textContent = "";
  settings.showModal();
}

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
}

function setBusy(value) {
  busy = value;
  document.querySelectorAll(".form-footer button, #clear-samples").forEach((button) => { button.disabled = value; });
}

const knownPlaces = {
  "Preston, UK": [53.76, -2.70],
  "Manchester, UK": [53.48, -2.24],
  "London, UK": [51.51, -0.13],
  "Blackpool, UK": [53.82, -3.05],
  "Lytham, UK": [53.74, -2.96],
  "Lake District, UK": [54.48, -3.08],
  "York, UK": [53.96, -1.08],
  "Edinburgh, UK": [55.95, -3.19],
  "Dorset coast, UK": [50.62, -2.26],
  "Lake Como, Italy": [45.99, 9.26],
  "Paris, France": [48.86, 2.35],
  "Lisbon, Portugal": [38.72, -9.14],
  "Barcelona, Spain": [41.39, 2.17],
  "New York, USA": [40.71, -74.01],
  "Tirana, Albania": [41.33, 19.82],
  "Amsterdam, Netherlands": [52.37, 4.89],
  "Istanbul, Türkiye": [41.01, 28.98]
};
const samplePlaces = {
  slow: "Lake Como, Italy",
  coast: "Dorset coast, UK",
  rain: "Edinburgh, UK",
  harbour: "Lisbon, Portugal"
};
const worldBounds = [0, 0, 720, 360];
let mapWorld = false;
let mapPlaces = [];
let selectedPlaceId = "";

function placeCoordinates(name) {
  const match = Object.keys(knownPlaces).find((label) => label.toLowerCase() === name.toLowerCase());
  return match ? knownPlaces[match] : null;
}

function placeFor(memory) {
  if (memory.place) return memory.place;
  const name = memory.sample ? samplePlaces[memory.id] : null;
  if (!name) return null;
  const [lat, lng] = knownPlaces[name];
  return { name, lat, lng };
}

function pinned(place) {
  return Number.isFinite(place.lat) && Number.isFinite(place.lng);
}

function loadPlaceFields(memory) {
  const place = memory ? placeFor(memory) : null;
  $("#memory-place").value = place?.name ?? "";
  const suggested = place && placeCoordinates(place.name);
  const custom = place && pinned(place) && (!suggested || suggested[0] !== place.lat || suggested[1] !== place.lng);
  $("#memory-latitude").value = custom ? place.lat : "";
  $("#memory-longitude").value = custom ? place.lng : "";
  $("#coordinate-fields").open = Boolean(custom);
}

function readPlaceFields() {
  const name = $("#memory-place").value.trim();
  const latitude = $("#memory-latitude").value;
  const longitude = $("#memory-longitude").value;
  if ((latitude || longitude) && (!name || !latitude || !longitude)) {
    throw new Error("Add a place name and both coordinates for a custom pin.");
  }
  if (!name) return null;
  const coordinates = latitude ? [Number(latitude), Number(longitude)] : placeCoordinates(name);
  return coordinates ? { name, lat: coordinates[0], lng: coordinates[1] } : { name };
}

function civilDate(year, month, day) {
  return new Date(Date.UTC(year, month, day));
}

function plusMonths(date, amount) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + amount;
  const lastDay = civilDate(year, month + 1, 0).getUTCDate();
  return civilDate(year, month, Math.min(date.getUTCDate(), lastDay));
}

function togetherDuration(start, today) {
  if (today < start) return null;
  let months = (today.getUTCFullYear() - start.getUTCFullYear()) * 12
    + today.getUTCMonth() - start.getUTCMonth();
  if (plusMonths(start, months) > today) months -= 1;
  const days = Math.round((today - plusMonths(start, months)) / 86400000);
  return [Math.floor(months / 12), months % 12, days];
}

function mapPoint(place) {
  return [(place.lng + 180) * 2, (90 - place.lat) * 2];
}

function fittedBounds(points) {
  if (!points.length) return worldBounds;
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const width = Math.min(720, Math.max(28, right - left + 24, (bottom - top + 24) * 2));
  const height = width / 2;
  return [
    Math.min(720 - width, Math.max(0, (left + right - width) / 2)),
    Math.min(360 - height, Math.max(0, (top + bottom - height) / 2)),
    width,
    height
  ];
}

function renderMap() {
  const pinGroups = new Map();
  for (const item of mapPlaces.filter(({ place }) => pinned(place))) {
    const key = `${item.place.lat},${item.place.lng}`;
    if (!pinGroups.has(key)) pinGroups.set(key, []);
    pinGroups.get(key).push(item);
  }
  const groups = [...pinGroups.values()];
  const points = groups.map(([{ place }]) => mapPoint(place));
  const [left, top, width, height] = mapWorld ? worldBounds : fittedBounds(points);
  $("#places-map").setAttribute("viewBox", [left, top, width, height].join(" "));
  const route = $("#map-route");
  route.setAttribute("d", points.slice().reverse().map(([x, y], index) => {
    return (index ? "L " : "M ") + x + " " + y;
  }).join(" "));
  const pins = $("#map-pins");
  pins.replaceChildren();
  groups.forEach((items, index) => {
    const [{ memory, place }] = items;
    const [x, y] = points[index];
    const button = withIcon(element("button", "map-pin"), "pin");
    button.type = "button";
    button.style.left = `${(x - left) * 100 / width}%`;
    button.style.top = `${(y - top) * 100 / height}%`;
    const label = items.length > 1 ? `${place.name}, ${countLabel(items.length)}` : place.name;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.dataset.placePin = memory.id;
    button.setAttribute("aria-pressed", String(memory.id === selectedPlaceId));
    pins.append(button);
  });
  $("#map-zoom").hidden = !points.length;
  $("#map-zoom").textContent = mapWorld ? "Fit pins" : "World view";
}

function openMap() {
  mapPlaces = [...state.memories].sort((a, b) => sortValue(b) - sortValue(a))
    .map((memory) => ({ memory, place: placeFor(memory) })).filter(({ place }) => place);
  mapWorld = false;
  selectedPlaceId = "";
  $("#selected-place").hidden = true;
  $("#land-shape").setAttribute("d", WORLD_LAND);
  renderMap();
  const count = new Set(mapPlaces.map(({ place }) => place.name.toLowerCase())).size;
  $("#map-summary").textContent = count ? `${count} ${count === 1 ? "place" : "places"} in our story` : "No places yet. Add a place when you edit a memory.";
  const list = $("#place-list");
  list.replaceChildren();
  for (const { memory, place } of mapPlaces) {
    const button = element("button", "place-row");
    button.type = "button";
    button.dataset.placeMemory = memory.id;
    const images = memoryPhotos(memory);
    const thumbnail = images.length ? displayImage(images[0]) : withIcon(element("span"), "letter");
    const copy = element("span");
    const details = `${place.name}${pinned(place) ? "" : " · No pin"}${memory.sample ? " · Sample" : ""}`;
    copy.append(element("strong", "", memory.title), element("small", "", details));
    button.append(thumbnail, copy);
    list.append(button);
  }
  $("#map-dialog").showModal();
  $("#map-dialog").scrollTop = 0;
}

function selectMapPlace(id) {
  const selected = mapPlaces.find(({ memory }) => memory.id === id);
  if (!selected) return;
  selectedPlaceId = id;
  const preview = $("#selected-place");
  const related = mapPlaces.filter(({ place }) => place.lat === selected.place.lat && place.lng === selected.place.lng);
  const list = related.map(({ memory }) => {
    const item = element("button", "text-button", memory.title);
    item.type = "button";
    item.dataset.placeMemory = memory.id;
    return item;
  });
  preview.replaceChildren(element("strong", "", selected.place.name), ...list);
  preview.hidden = false;
  document.querySelectorAll("[data-place-pin]").forEach((pin) => {
    pin.setAttribute("aria-pressed", String(pin.dataset.placePin === id));
  });
}

$("#map-zoom").addEventListener("click", () => {
  mapWorld = !mapWorld;
  renderMap();
});
$("#known-places").append(...Object.keys(knownPlaces).map((name) => new Option(name)));
$("#memory-place").addEventListener("input", () => {
  $("#memory-latitude").value = "";
  $("#memory-longitude").value = "";
});


document.querySelectorAll("[data-icon]").forEach((node) => withIcon(node, node.dataset.icon));
applyTheme();

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-close")) {
    if (!busy && !photoTask) button.closest("dialog").close();
  } else if (button.dataset.open === "map") {
    openMap();
  } else if (button.dataset.open === "settings") {
    openSettings();
  } else if (button.dataset.filter) {
    const choices = ["all", "photo", "letter"];
    const direction = choices.indexOf(button.dataset.filter) - choices.indexOf(filter);
    if (direction) {
      filter = button.dataset.filter;
      renderTimeline(null, Math.sign(direction));
    }
  } else if (button.dataset.homeStep) {
    homeCarousel.step(Number(button.dataset.homeStep));
  } else if (button.dataset.memoryStep) {
    memoryCarousel.step(Number(button.dataset.memoryStep));
  } else if (button.dataset.unlockMode) {
    setUnlockMode(button.dataset.unlockMode);
  } else if (button.dataset.action === "lock") {
    lockJournal();
  } else if (button.dataset.readMemory) {
    openMemory(button.dataset.readMemory);
  } else if (button.dataset.action === "add") {
    compose.showModal();
  } else if (button.dataset.compose) {
    compose.close();
    openEditor(null, button.dataset.compose);
    editor.classList.add("slide-over");
  } else if (button.dataset.placePin) {
    selectMapPlace(button.dataset.placePin);
  } else if (button.dataset.placeMemory) {
    $("#map-dialog").close();
    openMemory(button.dataset.placeMemory);
  }
});

$("#edit-memory").addEventListener("click", () => openEditor(selectedMemory));
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("cancel", (event) => {
    if (busy || photoTask) event.preventDefault();
  });
});

form.addEventListener("change", (event) => {
  if (event.target.name !== "precision") return;
  const previous = editorDate(activePrecision);
  dateDrafts.set(activePrecision, previous);
  const [previousYear, previousMonth] = dateParts(previous);
  const guessedYear = previousYear || CURRENT_YEAR;
  const mode = event.target.value;
  const remembered = dateDrafts.get(mode);
  const date = remembered && dateParts(remembered)[0] === guessedYear
    ? remembered
    : { mode, year: guessedYear, month: previousMonth };
  renderDateFields(date);
  activePrecision = mode;
});

$("#photos").addEventListener("change", async (event) => {
  if (busy || photoTask) return;
  const files = Array.from(event.target.files);
  event.target.value = "";
  if (!files.length) return;
  const slots = MAX_PHOTOS - draftPhotos.length;
  $("#editor-error").textContent = files.length > slots ? `You can add up to ${MAX_PHOTOS} photos.` : "";
  $("#save-memory").disabled = true;
  photoTask = (async () => {
    for (const file of files.slice(0, slots)) {
      try {
        draftPhotos.push(await processPhoto(file));
        renderDraftPhotos();
      } catch {
        $("#editor-error").textContent = "One or more photos could not be opened. Try a JPG or PNG copy.";
      }
    }
  })();
  try { await photoTask; }
  finally {
    photoTask = null;
    $("#save-memory").disabled = false;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy || photoTask) return;
  const title = $("#memory-input-title").value.trim();
  if (!title) {
    $("#editor-error").textContent = "Give this memory a title.";
    $("#memory-input-title").focus();
    return;
  }
  const story = $("#memory-input-story").value.trim();
  if (letterDraft && !editingId && !story) {
    $("#editor-error").textContent = "Write a few words for this letter.";
    $("#memory-input-story").focus();
    return;
  }
  let place;
  try { place = readPlaceFields(); }
  catch (error) {
    $("#memory-extras").open = true;
    $("#editor-error").textContent = error.message;
    return;
  }
  const record = {
    id: editingId ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (number) => number.toString(16)).join("-"),
    title,
    story,
    date: editorDate(form.elements.precision.value),
    author: $("#memory-input-author").value,
    photos: [...draftPhotos],
    place,
    sample: false
  };
  setBusy(true);
  try {
    await persist((latest) => ({
      ...latest,
      memories: [...latest.memories.filter((entry) => entry.id !== record.id), record]
    }));
    editor.close();
    if (reader.open) reader.close();
    filter = "all";
    refreshHome();
    renderTimeline(record.id);
    timeline.querySelector(":scope > :not([inert]) button")?.focus({ preventScroll: true });
    notify(record.photos.length ? "Memory saved" : "Letter saved");
  } catch {
    $("#editor-error").textContent = "This browser couldn’t save the memory. Your draft is still here.";
  } finally {
    setBusy(false);
  }
});

$("#delete-memory").addEventListener("click", async () => {
  if (busy || photoTask || !editingId || !window.confirm("Delete this memory from this browser?")) return;
  setBusy(true);
  try {
    await persist((latest) => ({ ...latest, memories: latest.memories.filter((entry) => entry.id !== editingId) }));
    editor.close();
    if (reader.open) reader.close();
    refreshHome();
    renderTimeline();
    notify("Memory deleted");
  } catch {
    $("#editor-error").textContent = "The memory couldn’t be deleted.";
  } finally {
    setBusy(false);
  }
});

$("#settings-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  try {
    const anniversary = $("#settings-date").value;
    const author = $("#settings-author").value;
    await persist((latest) => ({ ...latest, anniversary, author }));
    settings.close();
    refreshHome();
    renderTimeline();
    notify("Settings saved");
  } catch {
    $("#settings-error").textContent = "This browser couldn’t save your settings.";
  } finally {
    setBusy(false);
  }
});

$("#clear-samples").addEventListener("click", async () => {
  if (busy || !window.confirm("Remove all fictional sample memories? Your own memories will stay.")) return;
  setBusy(true);
  try {
    await persist((latest) => ({ ...latest, memories: latest.memories.filter((entry) => !entry.sample) }));
    settings.close();
    refreshHome();
    renderTimeline();
    notify("Sample memories removed");
  } catch {
    $("#settings-error").textContent = "The sample memories couldn’t be removed.";
  } finally {
    setBusy(false);
  }
});

const entrance = $("#entrance");
const entranceForm = $("#entrance-form");
const entranceCode = $("#entrance-code");
const entranceDate = $("#entrance-date");
let unlockMode = "passcode";

function setUnlockMode(mode) {
  unlockMode = mode;
  const useDate = mode === "date";
  entranceCode.disabled = entranceCode.parentElement.hidden = useDate;
  entranceDate.disabled = entranceDate.parentElement.hidden = !useDate;
  entranceDate.required = useDate;
  $("#entrance-error").textContent = "";
  slideChoice($(".entrance-modes"), [...entrance.querySelectorAll("[data-unlock-mode]")], mode, "unlockMode");
}

function lockJournal() {
  for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();
  const shell = $("#app-shell");
  shell.inert = shell.hidden = true;
  entranceForm.reset();
  setUnlockMode("passcode");
  entrance.hidden = false;
  entranceCode.focus({ preventScroll: true });
  syncClock();
}

entranceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const [year, month, day] = ANNIVERSARY.split("-");
  const correct = unlockMode === "date"
    ? entranceDate.value === ANNIVERSARY
    : entranceCode.value === day + month + year;
  if (!correct) {
    $("#entrance-error").textContent = "That date didn’t open the journal. Try again.";
    (unlockMode === "date" ? entranceDate : entranceCode).focus();
    return;
  }
  entranceForm.reset();
  $("#entrance-error").textContent = "";
  entrance.hidden = true;
  const shell = $("#app-shell");
  shell.hidden = shell.inert = false;
  if (!motion.matches) {
    shell.animate([{ opacity: 0, transform: "translateY(13px)" }, { opacity: 1, transform: "none" }], {
      duration: 380, easing: "cubic-bezier(.22,1,.36,1)"
    });
  }
  showCurrentPage(true);
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) lockJournal();
});

async function start() {
  try {
    database = await connectDatabase();
    state = await storedState() ?? state;
  } catch {
    notify("Browser storage is unavailable. Saving is disabled.");
  }
  refreshHome();
  renderTimeline();
  showCurrentPage();
  $("#unlock-app").disabled = false;
}

start();
