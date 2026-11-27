"use strict";

const icons = {
  brand: '<path d="M12 20 5.5 14a4.1 4.1 0 0 1 6-5.6l.5.5.5-.5a4.1 4.1 0 0 1 6 5.6Z"/><path d="M12 2v3m-1.5-1.5h3m6 1v3m-1.5-1.5h3"/>',
  heart: '<path d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.3 2 .9 2.2-1 2.8 2.8-1 2.2.9 2L23 13v2l-2.4.8-.9 2 1 2.2-2.2 2.2-2.2-1-2 .8L13 24" transform="translate(1.8 -.1) scale(.85)"/><path d="m9.7 19.4-1.8-.7-1.8.8-1.9-1.9.9-1.9-.8-1.7-2-.7v-2.7l2-.7.8-1.7-.9-1.9 1.9-1.9 1.9.9 1.7-.8" />',
  plus: '<path d="M12 5v14M5 12h14"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  edit: '<path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11Z"/>',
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
const deck = $("#memory-deck");
deck.tabIndex = 0;
const yearGrid = $("#year-grid");
const reader = $("#reader-dialog");
const editor = $("#editor-dialog");
const settings = $("#settings-dialog");
const yearDialog = $("#years-dialog");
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
    sample("slow", "A little slower by the lake", { mode: "day", value: "2026-09-13" }, "Flaka", "The light went soft, the boats came in, and we decided dinner could wait a little longer.", "lake", "ferry"),
    sample("coffee", "Coffee in the sun", { mode: "month", year: 2026, month: 5 }, "Sajid", "We found the little table by the window and stayed for a second cup.", "coffee"),
    sample("coast", "The long way back", { mode: "month", year: 2026, month: 3 }, "Flaka", "We took the coastal path home. Windy, cold, and worth it.", "coast"),
    sample("ferry", "The last ferry", { mode: "season", year: 2025, season: "Summer" }, "Sajid", "The sky had already gone pink by the time we made it to the crossing.", "ferry"),
    sample("chairs", "Two chairs in the sun", { mode: "season", year: 2024, season: "Spring" }, "Flaka", "We brought the chairs outside and spent an entire afternoon talking.", "garden"),
    sample("rain", "A rainy evening out", { mode: "month", year: 2022, month: 12 }, "Sajid", "We stopped under the lights to wait for the rain to pass.", "december"),
    sample("window", "The table by the window", { mode: "year", year: 2019 }, "Flaka", "Somehow, we always ended up at the same little spot.", "coffee"),
    sample("summer", "A summer by the sea", { mode: "season", year: 2016, season: "Summer" }, "Flaka", "The sand was still warm when we headed back along the path.", "coast", "ferry"),
    sample("harbour", "Along the harbour", { mode: "month", year: 2014, month: 8 }, "Sajid", "We watched the boats and made plans for the next time.", "lake")
  ];
  return { memories, anniversary: ANNIVERSARY, author: "Sajid" };
}

let state = initialState();
let year = CURRENT_YEAR;
let database;
let selectedMemory = null;
let editingId = null;
let draftPhotos = [];
let dateDrafts;
let activePrecision;
let busy = false;
let photoTask = null;
let entries = [];
let activeIndex = -1;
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

function memoryCount(yearNumber) {
  return state.memories.filter((memory) => dateParts(memory.date)[0] === yearNumber).length;
}

function renderYearLists() {
  for (const [yearNumber, cell] of yearButtons) {
    const count = memoryCount(yearNumber);
    cell.setAttribute("aria-current", String(yearNumber === year));
    cell.lastChild.textContent = countLabel(count);
  }
}

const yearButtons = YEARS.map((yearNumber) => {
  const cell = element("button", "year-cell");
  cell.type = "button";
  cell.dataset.year = yearNumber;
  cell.append(element("span", "", yearNumber), element("small"));
  yearGrid.append(cell);
  return [yearNumber, cell];
});

function withIcon(node, name) {
  node.innerHTML = icon(name);
  return node;
}

function displayImage(src, className = "", loading = "eager") {
  const img = element("img", className);
  img.src = src;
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

function renderLetterArt() {
  const art = element("span", "letter-art");
  art.setAttribute("aria-hidden", "true");
  const paper = element("span", "letter-paper");
  paper.append(element("span", "letter-handwriting", "With love,"), element("span", "letter-lines"));
  const envelope = element("span", "letter-envelope");
  const seal = withIcon(element("span", "letter-seal"), "heart");
  art.append(paper, envelope, seal);
  return art;
}

function coverButton(label, iconName) {
  const button = withIcon(element("button", "cover-icon"), iconName);
  button.type = "button";
  button.setAttribute("aria-label", label);
  return button;
}

function renderMemory(memory) {
  const slide = element("article", "memory-slide");
  slide.setAttribute("aria-label", memory.title);
  const photos = memoryPhotos(memory);
  const letter = !photos.length;
  const cover = element("div", letter ? "memory-cover letter-cover" : "memory-cover photo-cover");
  if (letter) cover.append(renderLetterArt());
  else cover.append(displayImage(photos[0], "cover-photo", "lazy"));

  const type = element("span", "cover-kind");
  type.append(withIcon(element("span"), letter ? "letter" : "image"), document.createTextNode(letter ? "Letter" : "Photo memory"));
  cover.append(type);
  if (!letter) {
    const gallery = coverButton(`View photos for ${memory.title}`, "expand");
    gallery.addEventListener("click", () => openMemory(memory.id));
    cover.append(gallery);
  }

  const heading = element("div", "cover-heading");
  heading.append(
    element("time", "cover-date", dateLabel(memory.date)),
    element("h3", "", memory.title),
    element("span", "cover-byline", memory.sample ? `From ${memory.author} · Sample` : `From ${memory.author}`)
  );
  cover.append(heading);

  const details = element("section", letter ? "memory-details letter-details" : "memory-details");
  const bar = element("div", "detail-bar");
  const label = letter ? "Read the letter" : "Read the story";
  const read = element("button", "read-button", label);
  read.type = "button";
  read.append(withIcon(element("span"), "chevron-down"));
  const edit = element("button", "edit-button");
  edit.type = "button";
  edit.append(withIcon(element("span"), "edit"), document.createTextNode("Edit"));
  edit.setAttribute("aria-label", `Edit ${memory.title}`);
  edit.addEventListener("click", () => openEditor(memory));
  bar.append(read, edit);
  const body = element("div", "memory-copy");
  body.tabIndex = -1;
  if (memory.story) body.append(element("p", "", memory.story));
  else body.append(element("p", "empty-story", letter ? "This letter has no text yet." : "There’s no story for this memory yet."));
  body.append(element("p", "signature", `— ${memory.author}`));
  if (!letter && !memory.sample && photos.some((src) => src.startsWith("assets/"))) {
    body.append(element("p", "empty-story", "Illustrative photo"));
  }
  read.addEventListener("click", () => {
    // Bring the story into this card's own scrollport without moving the deck.
    const top = details.offsetTop - 8;
    body.focus({ preventScroll: true });
    slide.scrollTo({ top, behavior: motion.matches ? "instant" : "smooth" });
  });
  details.append(bar, body);
  slide.append(cover, details);
  return slide;
}

function renderEmpty(yearNumber) {
  const slide = element("article", "memory-slide");
  slide.setAttribute("aria-label", `${yearNumber} has no memories yet`);
  const cover = element("div", "memory-cover empty-cover");
  const add = element("button", "primary", `Add a ${yearNumber} memory`);
  add.type = "button";
  add.dataset.action = "add";
  cover.append(withIcon(element("span", "empty-icon"), "letter"), element("h3", "", `A blank page for ${yearNumber}`), add);
  slide.append(cover);
  return slide;
}

function entryYear(entry) {
  return entry.memory ? dateParts(entry.memory.date)[0] : entry.year;
}

function renderFilmstrip() {
  const filmstrip = $("#filmstrip");
  const count = Math.min(7, entries.length);
  const start = Math.max(0, Math.min(activeIndex - 3, entries.length - count));
  // Keep the buttons in place during swipes through the same visible range.
  const key = `${start}:${count}`;
  if (filmstrip.dataset.range !== key) {
    filmstrip.dataset.range = key;
    filmstrip.replaceChildren();
    entries.slice(start, start + count).forEach(({ memory, year: entryYearNumber }, offset) => {
      const thumb = element("button", "film-thumb");
      thumb.type = "button";
      thumb.dataset.frame = start + offset;
      thumb.setAttribute("aria-label", memory?.title ?? `Empty ${entryYearNumber} chapter`);
      const photos = memory ? memoryPhotos(memory) : [];
      if (photos.length) thumb.append(displayImage(photos[0]));
      else thumb.append(withIcon(element("span"), "letter"));
      filmstrip.append(thumb);
    });
  }
  for (const thumb of filmstrip.children) {
    thumb.setAttribute("aria-current", String(Number(thumb.dataset.frame) === activeIndex));
  }
}

function setActive(index) {
  if (index === activeIndex || !entries[index]) return;
  const previous = deck.children[activeIndex];
  const current = deck.children[index];
  if (previous?.contains(document.activeElement)) {
    // A hidden card should never retain keyboard focus.
    deck.focus({ preventScroll: true });
  }
  if (previous) previous.inert = true;
  current.inert = false;
  activeIndex = index;
  const entry = entries[index];
  year = entryYear(entry);
  try {
    sessionStorage.setItem("evermore-year", String(year));
    sessionStorage.setItem("evermore-memory", entry.memory?.id ?? "");
  } catch {}

  $("#dock-year").innerHTML = `${year} ${icon("chevron-down")}`;
  $("#dock-year").setAttribute("aria-label", `${year}, choose a year`);
  const total = state.memories.length;
  $("#deck-position").textContent = entry.memory
    ? `${index + 1 - entries.slice(0, index).filter((item) => !item.memory).length} of ${total}`
    : "No memories yet";
  document.querySelectorAll("[data-step]").forEach((button) => {
    button.disabled = !entries[index + Number(button.dataset.step)];
  });
  renderYearLists();
  renderFilmstrip();
}

function scrollToEntry(index, animate = false) {
  const slide = deck.children[index];
  if (!slide) return;
  const left = slide.offsetLeft - deck.firstElementChild.offsetLeft;
  if (animate && !motion.matches) {
    deck.scrollTo({ left, behavior: "smooth" });
  } else {
    deck.scrollTo({ left, behavior: "instant" });
    setActive(index);
  }
}

function renderDeck(targetYear = year, targetId = entries[activeIndex]?.memory?.id) {
  const memories = [...state.memories].sort((a, b) => sortValue(b) - sortValue(a));
  entries = memories.map((memory) => ({ memory }));
  let index = targetId ? entries.findIndex((entry) => entry.memory.id === targetId) : -1;
  if (index < 0) index = entries.findIndex((entry) => entryYear(entry) === targetYear);
  if (index < 0) {
    const nextOlder = entries.findIndex((entry) => entryYear(entry) < targetYear);
    index = nextOlder < 0 ? entries.length : nextOlder;
    entries.splice(index, 0, { year: targetYear });
  }

  activeIndex = -1;
  $("#filmstrip").removeAttribute("data-range");
  deck.replaceChildren(...entries.map(({ memory, year: entryYearNumber }) => {
    const slide = memory ? renderMemory(memory) : renderEmpty(entryYearNumber);
    slide.inert = true;
    return slide;
  }));
  document.querySelectorAll(".anniversary-date").forEach((date) => {
    date.dateTime = state.anniversary;
    date.textContent = dateLabel({ mode: "day", value: state.anniversary });
  });
  scrollToEntry(index);
}

function jumpToYear(targetYear, targetId) {
  const index = entries.findIndex((entry) => targetId
    ? entry.memory?.id === targetId
    : entryYear(entry) === targetYear);
  if (index >= 0) scrollToEntry(index);
  else renderDeck(targetYear, targetId ?? null);
}

let scrollFrame = 0;
deck.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    if (deck.children.length < 2) return;
    const step = deck.children[1].offsetLeft - deck.children[0].offsetLeft;
    if (step > 0) setActive(Math.round(deck.scrollLeft / step));
  });
}, { passive: true });

let deckWidth = 0;
new ResizeObserver(() => {
  if (deck.clientWidth === deckWidth) return;
  deckWidth = deck.clientWidth;
  scrollToEntry(activeIndex);
}).observe(deck);

deck.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
  if (!direction || !entries[activeIndex + direction]) return;
  event.preventDefault();
  scrollToEntry(activeIndex + direction, true);
});

function openMemory(id) {
  const memory = state.memories.find((entry) => entry.id === id);
  if (!memory) return;
  selectedMemory = memory;
  const placeholder = memory.photos.some((src) => src.startsWith("assets/"));
  const note = memory.sample ? " · Sample memory" : placeholder ? " · Illustrative photo" : "";
  $("#memory-date").textContent = dateLabel(memory.date) + note;
  $("#memory-title").textContent = memory.title;
  $("#memory-story").textContent = memory.story;
  $("#memory-story").hidden = !memory.story;
  $("#memory-author").textContent = `Added by ${memory.author}`;
  const media = $("#reader-media");
  media.replaceChildren();
  if (memory.photos.length) {
    const track = element("div", "photo-track");
    track.setAttribute("role", "region");
    track.setAttribute("aria-label", "Memory photos");
    track.append(...memory.photos.map((src, index) => {
      const img = displayImage(src);
      img.alt = `Photo ${index + 1} for ${memory.title}`;
      return img;
    }));
    media.append(track);
    if (memory.photos.length > 1) addPhotoNavigation(media, track, memory.photos.length);
  }
  reader.showModal();
  reader.scrollTop = 0;
}

function addPhotoNavigation(media, track, count) {
  const controls = element("div", "photo-controls");
  const previous = withIcon(element("button"), "chevron-left");
  const next = withIcon(element("button"), "chevron-right");
  for (const [button, label] of [[previous, "Previous photo"], [next, "Next photo"]]) {
    button.type = "button";
    button.setAttribute("aria-label", label);
  }
  const counter = element("span");
  let index = 0;
  function update() {
    index = Math.round(track.scrollLeft / track.clientWidth);
    counter.textContent = `${index + 1} / ${count}`;
    previous.disabled = index === 0;
    next.disabled = index >= count - 1;
  }
  function goTo(nextIndex) {
    track.scrollTo({ left: nextIndex * track.clientWidth, behavior: motion.matches ? "instant" : "smooth" });
  }
  previous.addEventListener("click", () => goTo(index - 1));
  next.addEventListener("click", () => goTo(index + 1));
  track.addEventListener("scroll", update, { passive: true });
  controls.append(previous, counter, next);
  media.append(controls);
  previous.disabled = true;
  counter.textContent = `1 / ${count}`;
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

function defaultDate(inYear) {
  return inYear === CURRENT_YEAR ? { mode: "day", value: nowDate() } : { mode: "year", year: inYear };
}

function openEditor(memory, format = "photo") {
  editingId = memory?.id ?? null;
  letterDraft = memory ? memoryKind(memory) === "letter" : format === "letter";
  draftPhotos = memory ? [...memoryPhotos(memory)] : [];
  form.reset();
  $("#editor-heading").textContent = letterDraft
    ? (editingId ? "Edit letter" : "Write a letter")
    : (editingId ? "Edit memory" : "Add a photo memory");
  $("#memory-input-title").value = memory?.title ?? "";
  $("#memory-input-story").value = memory?.story ?? "";
  const authorField = $("#memory-input-author");
  authorField.querySelector('option[value="Sajid & Flaka"]')?.remove();
  if (memory?.author === "Sajid & Flaka") authorField.append(new Option(memory.author, memory.author));
  authorField.value = memory?.author ?? state.author;
  $("#delete-memory").hidden = !editingId;
  $("#editor-error").textContent = "";
  const date = memory?.date ?? defaultDate(year);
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
  $("#memory-input-story").placeholder = letterDraft ? "Dear…" : "What do you remember?";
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

document.querySelectorAll("[data-icon]").forEach((node) => withIcon(node, node.dataset.icon));

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-close")) {
    if (!busy && !photoTask) button.closest("dialog").close();
  } else if (button.dataset.open === "years") {
    yearDialog.showModal();
  } else if (button.dataset.open === "settings") {
    openSettings();
  } else if (button.dataset.year) {
    yearDialog.close();
    jumpToYear(Number(button.dataset.year));
  } else if (button.dataset.step) {
    scrollToEntry(activeIndex + Number(button.dataset.step), true);
  } else if (button.dataset.frame !== undefined) {
    const index = Number(button.dataset.frame);
    scrollToEntry(index, Math.abs(index - activeIndex) === 1);
  } else if (button.dataset.action === "add") {
    compose.showModal();
  } else if (button.dataset.compose) {
    compose.close();
    openEditor(null, button.dataset.compose);
  } else if (button.dataset.action === "anniversary") {
    const beginning = state.memories.find((entry) => entry.id === "our-beginning");
    const beginningYear = beginning ? dateParts(beginning.date)[0] : Number(state.anniversary.slice(0, 4));
    jumpToYear(beginningYear, beginning?.id);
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
  const guessedYear = previousYear || year;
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
  const record = {
    id: editingId ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (number) => number.toString(16)).join("-"),
    title,
    story,
    date: editorDate(form.elements.precision.value),
    author: $("#memory-input-author").value,
    photos: [...draftPhotos],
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
    renderDeck(dateParts(record.date)[0], record.id);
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
    renderDeck();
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
    renderDeck();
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
    renderDeck();
    notify("Sample memories removed");
  } catch {
    $("#settings-error").textContent = "The sample memories couldn’t be removed.";
  } finally {
    setBusy(false);
  }
});

async function start() {
  try {
    database = await connectDatabase();
    state = await storedState() ?? state;
  } catch {
    notify("Browser storage is unavailable. Saving is disabled.");
  }
  let lastMemory;
  try {
    lastMemory = sessionStorage.getItem("evermore-memory");
    const lastYear = Number(sessionStorage.getItem("evermore-year"));
    if (YEARS.includes(lastYear)) year = lastYear;
  } catch {}
  renderDeck(year, lastMemory);
}

start();
