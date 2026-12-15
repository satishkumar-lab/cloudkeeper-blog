const header = document.getElementById("site-header");
const promo = document.getElementById("promo");
const nav = document.getElementById("primary-nav");

function syncHeader() {
  document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
}

document.querySelector(".promo-close").addEventListener("click", () => {
  promo.hidden = true;
  syncHeader();
});

const promoSlides = [...promo.querySelectorAll(".promo-slide")];
const promoDots = [...promo.querySelectorAll(".promo-dot")];
let promoIndex = 0;

function showPromo(index) {
  const previous = promoIndex;
  promoIndex = index;
  promo.dataset.theme = String(index);
  promoSlides.forEach((slide, i) => {
    const active = i === index;
    slide.classList.toggle("is-on", active);
    slide.classList.toggle("is-out", i === previous && !active);
    slide.setAttribute("aria-hidden", String(!active));
  });
  promoDots.forEach((dot, i) => {
    const active = i === index;
    const arc = dot.querySelector(".arc");
    arc.classList.remove("is-run");
    dot.classList.toggle("is-active", active);
    if (active) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const arc = promoDots[index].querySelector(".arc");
  void arc.getBoundingClientRect();
  arc.classList.add("is-run");
}

promo.addEventListener("animationend", (event) => {
  if (!event.target.classList.contains("arc")) return;
  if (promo.hidden) return;
  showPromo((promoIndex + 1) % promoSlides.length);
});

promoDots.forEach((dot, i) => {
  dot.addEventListener("click", () => {
    if (i === promoIndex) return;
    showPromo(i);
  });
});

if (promoSlides.length) showPromo(0);
syncHeader();
window.addEventListener("resize", syncHeader);

const cluster = document.getElementById("nav-cluster");
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = window.matchMedia("(max-width: 1180px)");

function setDrawer(open) {
  cluster.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.classList.toggle("nav-open", open);
  if (!open) closeMenus();
}

menuToggle.addEventListener("click", () => {
  const open = !cluster.classList.contains("is-open");
  if (open) document.getElementById("search-panel").classList.remove("is-open");
  setDrawer(open);
});

const mega = document.getElementById("mega");
const triggers = [...document.querySelectorAll("[data-menu]")];
const panels = [...document.querySelectorAll(".mega-panel")];

function closeMenus() {
  triggers.forEach((btn) => {
    btn.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
  panels.forEach((panel) => {
    panel.hidden = true;
  });
  mega.hidden = true;
}

function dockPanels() {
  panels.forEach((panel) => {
    panel.style.left = "";
    panel.style.transform = "";
    if (mobileNav.matches) {
      const btn = document.querySelector(`[data-menu="${panel.dataset.panel}"]`);
      btn.after(panel);
    } else {
      mega.append(panel);
    }
  });
  if (!mobileNav.matches) setDrawer(false);
}

function placePanel(btn, panel) {
  if (mobileNav.matches) return;
  if (panel.dataset.align === "trigger") {
    const navRect = nav.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const center = btnRect.left + btnRect.width / 2 - navRect.left;
    panel.style.left = `${center}px`;
    panel.style.transform = "translateX(-50%)";
  } else {
    panel.style.left = "50%";
    panel.style.transform = "translateX(-50%)";
  }
}

triggers.forEach((btn) => {
  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    const already = btn.classList.contains("is-open");
    closeMenus();
    if (already) return;
    const panel = document.querySelector(`[data-panel="${btn.dataset.menu}"]`);
    btn.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    if (mobileNav.matches) {
      mega.hidden = true;
    } else {
      mega.hidden = false;
      placePanel(btn, panel);
    }
  });
});

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-menu]") || event.target.closest(".mega") || event.target.closest("#nav-cluster")) return;
  closeMenus();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeMenus();
  if (cluster.classList.contains("is-open")) setDrawer(false);
});
cluster.addEventListener("click", (event) => {
  if (!mobileNav.matches || !event.target.closest("a")) return;
  setDrawer(false);
});
mobileNav.addEventListener("change", dockPanels);
dockPanels();
mega.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenus();
});

const searchPanel = document.getElementById("search-panel");
const searchBtn = document.querySelector(".search-btn");
const searchForm = document.getElementById("search-form");
const searchNote = document.getElementById("search-note");
searchBtn.addEventListener("click", () => {
  const open = searchPanel.classList.toggle("is-open");
  searchBtn.setAttribute("aria-expanded", String(open));
  if (open) {
    setDrawer(false);
    searchForm.elements.q.focus();
  }
});
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchForm.elements.q.value.trim().toLowerCase();
  if (!query) {
    searchNote.textContent = "Enter a word from the article.";
    return;
  }
  const headings = [...document.querySelectorAll("main h1, main h2, main p")];
  const hit = headings.find((node) => node.textContent.toLowerCase().includes(query));
  if (!hit) {
    searchNote.textContent = "No matches on this page.";
    return;
  }
  hit.scrollIntoView({ behavior: "smooth", block: "center" });
  searchNote.textContent = "Jumped to a matching section.";
});

const tocLinks = [...document.querySelectorAll(".toc a")];
const sections = tocLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function markToc() {
  let current = sections[0];
  const line = window.scrollY + header.offsetHeight + 24;
  sections.forEach((section) => {
    if (section.offsetTop <= line) current = section;
  });
  tocLinks.forEach((link) => {
    const match = current && link.getAttribute("href") === `#${current.id}`;
    link.classList.toggle("is-active", Boolean(match));
  });
}
document.addEventListener("scroll", markToc, { passive: true });
markToc();

function bindForm(form, message) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const note = form.querySelector(".form-note") || document.getElementById("footer-note");
    note.textContent = message;
    form.reset();
  });
}
bindForm(document.getElementById("subscribe-form"), "You are on the list. Watch your inbox for FinOps updates.");
bindForm(document.getElementById("footer-subscribe"), "You are on the list. Watch your inbox for FinOps updates.");
bindForm(document.getElementById("comment-form"), "Thanks. Your comment has been received.");

const aiCard = document.querySelector(".ai-summary");
const aiParas = [...document.querySelectorAll(".ai-body .ai-copy")];
const aiLive = document.getElementById("ai-live-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const readyLabel = "See which plan fits";
let stopSummary = () => {};

function playSummary() {
  if (!aiCard || !aiParas.length || !aiLive) return () => {};
  const groups = aiParas.map((node) => (node.dataset.full || node.textContent.trim()).split(/\s+/));
  aiParas.forEach((node, index) => {
    node.dataset.full = groups[index].join(" ");
  });
  const timers = [];
  const later = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  };
  const stop = () => timers.forEach((id) => window.clearTimeout(id));
  const tokenFor = (word) => {
    const token = document.createElement("span");
    token.className = /%/.test(word) ? "ai-word is-stat" : "ai-word";
    token.textContent = word;
    return token;
  };
  const fillAll = () => {
    aiParas.forEach((node, index) => {
      node.classList.remove("is-caret");
      node.replaceChildren(...groups[index].map(tokenFor));
    });
  };

  if (reduceMotion) {
    fillAll();
    aiCard.classList.remove("is-reading", "is-writing");
    aiCard.classList.add("is-ready");
    aiLive.textContent = readyLabel;
    return stop;
  }

  aiParas.forEach((node) => {
    node.classList.remove("is-caret");
    node.replaceChildren();
  });
  aiCard.classList.remove("is-writing", "is-ready");
  aiCard.classList.add("is-reading");
  aiLive.textContent = "Reading this article";
  later(() => {
    aiLive.textContent = "Pulling out the savings";
  }, 700);
  later(() => {
    aiCard.classList.remove("is-reading");
    aiCard.classList.add("is-writing");
    aiLive.textContent = "Writing the summary";
    let paragraph = 0;
    let word = 0;
    const write = () => {
      aiParas.forEach((node) => node.classList.remove("is-caret"));
      aiParas[paragraph].classList.add("is-caret");
      aiParas[paragraph].append(tokenFor(groups[paragraph][word]));
      word += 1;
      if (word < groups[paragraph].length) {
        later(write, word < 10 ? 38 : 16);
        return;
      }
      aiParas[paragraph].classList.remove("is-caret");
      paragraph += 1;
      word = 0;
      if (paragraph < groups.length) {
        later(write, 140);
        return;
      }
      aiCard.classList.remove("is-writing");
      aiCard.classList.add("is-ready");
      aiLive.textContent = readyLabel;
    };
    write();
  }, 1400);
  return stop;
}

stopSummary = playSummary();

const aiBrief = document.querySelector(".ai-brief");
const aiBriefCopy = [...document.querySelectorAll(".ai-brief-copy p")];
const aiBriefLive = document.getElementById("ai-live-text-2");
let stopBrief = () => {};

function playParagraphs(card, paragraphs, statusEl) {
  const texts = paragraphs.map((node) => node.dataset.full || node.textContent.trim());
  paragraphs.forEach((node, index) => {
    node.dataset.full = texts[index];
  });
  let timer = 0;
  const stop = () => window.clearTimeout(timer);
  paragraphs.forEach((node) => node.classList.remove("is-caret"));

  if (reduceMotion) {
    paragraphs.forEach((node, index) => {
      node.textContent = texts[index];
    });
    card.classList.remove("is-reading", "is-writing");
    card.classList.add("is-ready");
    if (statusEl) statusEl.textContent = "Summary ready";
    return stop;
  }

  paragraphs.forEach((node) => {
    node.textContent = "";
  });
  card.classList.remove("is-writing", "is-ready");
  card.classList.add("is-reading");
  if (statusEl) statusEl.textContent = "Reading this article";

  timer = window.setTimeout(() => {
    card.classList.remove("is-reading");
    card.classList.add("is-writing");
    if (statusEl) statusEl.textContent = "Writing the summary";
    const words = texts.map((text) => text.split(/\s+/));
    let paragraph = 0;
    let word = 0;
    const write = () => {
      paragraphs[paragraph].classList.add("is-caret");
      word += 1;
      paragraphs[paragraph].textContent = words[paragraph].slice(0, word).join(" ");
      if (word < words[paragraph].length) {
        timer = window.setTimeout(write, word < 6 ? 42 : 20);
        return;
      }
      paragraphs[paragraph].classList.remove("is-caret");
      paragraph += 1;
      word = 0;
      if (paragraph < words.length) {
        timer = window.setTimeout(write, 120);
        return;
      }
      card.classList.remove("is-writing");
      card.classList.add("is-ready");
      if (statusEl) statusEl.textContent = "Summary ready";
    };
    write();
  }, 900);

  return stop;
}

const aiStage = document.querySelector(".ai-stage");
document.querySelectorAll("[data-ai]").forEach((button) => {
  button.addEventListener("click", () => {
    aiStage.dataset.option = button.dataset.ai;
    document.querySelectorAll("[data-ai]").forEach((item) => {
      const on = item === button;
      item.classList.toggle("is-on", on);
      item.setAttribute("aria-pressed", String(on));
    });
    if (button.dataset.ai === "1") {
      stopSummary();
      stopSummary = playSummary();
    }
    if (button.dataset.ai === "2" && aiBrief && aiBriefCopy.length) {
      stopBrief();
      stopBrief = playParagraphs(aiBrief, aiBriefCopy, aiBriefLive);
    }
  });
});
