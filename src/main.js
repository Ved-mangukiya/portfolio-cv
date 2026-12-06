import "./styles/main.css";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  createIcons,
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Globe,
  GraduationCap,
  Images,
  Languages as LanguagesIcon,
  Layers,
  Maximize2,
  MessageCircle,
  Palette,
  Phone,
  Play,
  Timer,
  Workflow,
  X,
} from "lucide";

import {
  aiIdes,
  aiTools,
  asset,
  driveEmbed,
  driveThumb,
  driveView,
  education,
  extractDriveId,
  githubRepoCount,
  githubRepos,
  githubUsername,
  links,
  posts,
  profile,
  skills,
  tools,
  videos,
  webScreens,
} from "./config/portfolioData.js";
import githubContribSnapshot from "./config/githubContribSnapshot.json";
import { t, ui } from "./i18n.js";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   SMALL HELPERS
   ============================================================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let currentLang = document.documentElement.dataset.lang === "gu" ? "gu" : "en";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

const bi = (tag, className, value, extra = "") =>
  `<${tag} class="${className}" data-en="${escapeHtml(value.en)}" data-gu="${escapeHtml(value.gu)}"${extra}>${escapeHtml(
    value.en
  )}</${tag}>`;

const refreshIcons = () => {
  createIcons({
    icons: {
      ArrowDown,
      ArrowUpRight,
      Check,
      ChevronLeft,
      ChevronRight,
      Clapperboard,
      ClipboardList,
      Copy,
      Download,
      ExternalLink,
      FolderOpen,
      Globe,
      GraduationCap,
      Images,
      Languages: LanguagesIcon,
      Layers,
      Maximize2,
      MessageCircle,
      Palette,
      Phone,
      Play,
      Timer,
      Workflow,
      X,
    },
    attrs: { "stroke-width": 1.8, "aria-hidden": "true" },
  });
};

/* ============================================================
   RENDER — TOOLS
   ============================================================ */
const renderTools = () => {
  $("#tool-list").innerHTML = tools.map((tool) => `<li>${escapeHtml(tool)}</li>`).join("");
};

const renderAiLogoChip = (tool) => {
  const logo = asset(`logos/${tool.slug}.svg`);
  return `
  <li class="ai-chip" style="--brand:${tool.brand}">
    <img class="ai-chip__logo" src="${logo}" width="18" height="18" alt="" loading="eager" decoding="async" />
    <span class="ai-chip__text">
      <span class="ai-chip__name">${escapeHtml(tool.name)}</span>
      <span class="ai-chip__sub">${escapeHtml(tool.company)}</span>
    </span>
  </li>`;
};

const renderAiTools = () => {
  const list = $("#ai-list");
  if (list) list.innerHTML = aiTools.map(renderAiLogoChip).join("");

  const ideList = $("#ide-list");
  if (ideList) ideList.innerHTML = aiIdes.map(renderAiLogoChip).join("");

  const marquee = $("#ai-marquee-track");
  if (marquee) {
    const unique = [...aiIdes, ...aiTools.filter((t) => !aiIdes.some((i) => i.slug === t.slug))];
    const row = unique
      .map(
        (item) =>
          `<span class="ai-marquee__item"><img src="${asset(`logos/${item.slug}.svg`)}" width="15" height="15" alt="" loading="eager" decoding="async" />${escapeHtml(item.name)}</span>`
      )
      .join("");
    marquee.innerHTML = row + row;
  }
};

/* ============================================================
   RENDER — VIDEOS
   ============================================================ */
const renderVideos = () => {
  const grid = $("#video-grid");
  grid.innerHTML = videos
    .map((video) => {
      const title = escapeHtml(video.title.en);
      return `
      <article class="video-card" data-id="${video.id}" data-reveal>
        <div class="video-media">
          <div class="video-player-box" data-player="${video.id}" data-fallback-label="${title}">
            <img class="poster js-fade" src="${asset(video.poster)}" width="720" height="1280"
                 alt="Video poster — ${title}" loading="lazy" decoding="async"
                 data-drive-id="${video.driveId}" data-drive-size="720" />
            <span class="scrim" aria-hidden="true"></span>
            <iframe data-video-iframe="${video.id}" data-src="${driveEmbed(video.driveId)}"
                    title="${title}" allow="autoplay; fullscreen; encrypted-media"
                    allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
          </div>
        </div>

        <div class="video-body">
          <div class="video-meta-row">
            ${bi("span", "video-cat", video.category)}
            <span class="video-duration-pill">${video.duration} · ${video.fps}fps</span>
          </div>
          ${bi("h3", "video-title", video.title)}
          <p class="video-client">${escapeHtml(video.client)}</p>
          ${bi("p", "video-summary", video.summary)}
          <div class="video-actions">
            <button class="mini-btn" type="button" data-action="expand" aria-label="${t("work.watchLarger", currentLang)} — ${title}">
              <i data-lucide="maximize-2"></i>
              <span data-i18n="work.watchLarger">Watch larger</span>
            </button>
            <a class="video-drive-link" href="${driveView(video.driveId)}" target="_blank" rel="noopener"
               aria-label="${t("work.openDrive", currentLang)} — ${title}">
              <span data-i18n="work.openDrive">Open in Drive</span>
              <i data-lucide="arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>`;
    })
    .join("");

  const meta = $("#video-carousel-meta");
  if (meta) {
    meta.innerHTML = `
      <div class="video-dots">${videos.map((_, i) => `<span${i === 0 ? ' class="is-on"' : ""}></span>`).join("")}</div>
      <span class="video-swipe-hint" data-i18n="work.swipe">Swipe to browse</span>`;
  }
};

/* ============================================================
   RENDER — POSTS
   ============================================================ */
const renderPosts = () => {
  const grid = $("#post-grid");
  grid.innerHTML = posts
    .map((post, index) => {
      const title = escapeHtml(post.title.en);
      const isLandscape = post.ratio === "landscape";
      return `
      <article class="post-card" data-reveal>
        <button class="post-card__media${post.fit === "contain" ? " is-contain" : ""}" type="button" data-open-post="${index}"
                data-fallback-label="${title}" aria-label="${t("work.tapPost", currentLang)} — ${title}">
          <img class="js-fade" src="${asset(post.thumb)}"
               srcset="${asset(post.thumb)} 600w, ${asset(post.image)} 1200w"
               sizes="(min-width: 900px) 31vw, (min-width: 640px) 46vw, 46vw"
               width="${isLandscape ? 600 : 600}" height="${isLandscape ? 424 : 600}"
               alt="${title}" loading="lazy" decoding="async"
               data-drive-id="${post.driveId}" data-drive-size="600" />
          <span class="post-card__zoom" aria-hidden="true"><i data-lucide="maximize-2"></i></span>
        </button>
        <div class="post-card__body">
          ${bi("span", "post-card__cat", post.category)}
          ${bi("h3", "post-card__title", post.title)}
        </div>
      </article>`;
    })
    .join("");
};

/* ============================================================
   RENDER — SKILLS
   ============================================================ */
const renderSkills = () => {
  const grid = $("#skills-grid");
  grid.innerHTML = skills
    .map(
      (skill, index) => `
      <article class="skill-card" data-reveal>
        <span class="skill-card__index" aria-hidden="true">0${index + 1}</span>
        <div class="skill-card__icon"><i data-lucide="${skill.icon}"></i></div>
        ${bi("h3", "", skill.title)}
        <ul class="skill-list">
          ${skill.items
            .map(
              (item) =>
                `<li data-en="${escapeHtml(item.en)}" data-gu="${escapeHtml(item.gu)}">${escapeHtml(item.en)}</li>`
            )
            .join("")}
        </ul>
      </article>`
    )
    .join("");
};

/* ============================================================
   RENDER — EDUCATION / SCREENS
   ============================================================ */
const renderEducation = () => {
  const list = $("#education-list");
  list.innerHTML = education
    .map((item) => {
      return `
        <li>
          ${bi("h4", "", item.degree)}
          ${bi("span", "detail", item.detail)}
          ${bi("p", "school", item.school)}
        </li>`;
    })
    .join("");
};

const renderScreens = () => {
  const grid = $("#screens-grid");
  grid.innerHTML = webScreens
    .map(
      (screen, index) => `
      <figure class="screen" data-reveal>
        <button class="screen__btn" type="button" data-open-screen="${index}"
                data-fallback-label="${escapeHtml(screen.title[currentLang])}"
                aria-label="${escapeHtml(screen.alt[currentLang])}">
          <img class="js-fade" src="${asset(screen.thumb)}"
               srcset="${asset(screen.thumb)} 700w, ${asset(screen.image)} 1400w"
               sizes="(min-width: 900px) 31vw, 78vw"
               width="700" height="458" alt="${escapeHtml(screen.alt[currentLang])}"
               loading="lazy" decoding="async" />
        </button>
      </figure>`
    )
    .join("");
};

/* ============================================================
   OPTICAL LIQUID GLASS LENS + GITHUB CONTRIBUTION GRAPH
   ============================================================ */
const initLiquidGlassLens = () => {
  const mapEl = $("#liquid-lens-map");
  if (!mapEl) return;
  try {
    const size = 96;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    const half = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Rounded-box rim distance so the center stays crystal-clear while rims refract optically
        const nx = (x - half) / half;
        const ny = (y - half) / half;
        const edge = Math.max(Math.abs(nx), Math.abs(ny));
        const bevel = Math.max(0, (edge - 0.72) / 0.28);
        const curve = bevel * bevel * 96;
        const len = Math.hypot(nx, ny) || 1;
        const r = Math.max(0, Math.min(255, Math.round(128 + (nx / len) * curve)));
        const g = Math.max(0, Math.min(255, Math.round(128 + (ny / len) * curve)));
        const i = (y * size + x) * 4;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const url = canvas.toDataURL("image/png");
    mapEl.setAttribute("href", url);
    mapEl.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
  } catch (e) {
    /* fallback to specular glass rim */
  }
};

const renderGithubGraph = (data) => {
  const graph = $("#gh-graph");
  const monthsEl = $("#gh-months");
  const totalEl = $("#gh-total-count");
  const repoCountEl = $("#gh-repo-count");
  const tooltipEl = $("#gh-tooltip");
  if (!graph || !data?.contributions?.length) return;

  const days = data.contributions;
  const total = data.total?.lastYear ?? days.reduce((s, d) => s + (d.count || 0), 0);
  if (totalEl) totalEl.textContent = String(total);
  if (repoCountEl) repoCountEl.textContent = String(githubRepoCount);

  // Group into Sun..Sat columns
  const firstDate = new Date(`${days[0].date}T00:00:00Z`);
  const leadPad = firstDate.getUTCDay();
  const padded = [...Array(leadPad).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  let peak = { count: 0, date: "" };
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let lastMonth = -1;

  if (monthsEl) {
    monthsEl.innerHTML = weeks
      .map((week) => {
        const firstReal = week.find(Boolean);
        if (!firstReal) return "<span></span>";
        const m = new Date(`${firstReal.date}T00:00:00Z`).getUTCMonth();
        if (m !== lastMonth) {
          lastMonth = m;
          return `<span>${monthNames[m]}</span>`;
        }
        return "<span></span>";
      })
      .join("");
  }

  graph.innerHTML = weeks
    .map(
      (week, colIdx) => `
      <div class="gh-col" style="--col:${colIdx}">
        ${week
          .map((day) => {
            if (!day) return `<span class="gh-day gh-day--pad" aria-hidden="true"></span>`;
            if (day.count > peak.count) peak = day;
            return `<button class="gh-day" type="button" data-level="${day.level}" data-date="${day.date}" data-count="${day.count}" aria-label="${day.count} contributions on ${day.date}"></button>`;
          })
          .join("")}
      </div>`
    )
    .join("");

  const formatTip = (count, dateStr) => {
    const dt = new Date(`${dateStr}T00:00:00Z`);
    const label = dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
    return `${count} contribution${count === 1 ? "" : "s"} on ${label}`;
  };

  if (tooltipEl && peak.date) {
    tooltipEl.textContent = `Tap or hover any day · Peak: ${formatTip(peak.count, peak.date)}`;
  }

  // On narrow screens, start scrolled toward the most recent active months
  const graphWrap = graph.closest(".gh-graph-wrap");
  if (graphWrap && graphWrap.scrollWidth > graphWrap.clientWidth) {
    requestAnimationFrame(() => {
      graphWrap.scrollLeft = graphWrap.scrollWidth;
    });
  }

  const updateTip = (target) => {
    const btn = target.closest(".gh-day[data-date]");
    if (!btn || !tooltipEl) return;
    tooltipEl.textContent = formatTip(Number(btn.dataset.count), btn.dataset.date);
  };
  if (!graph.dataset.bound) {
    graph.dataset.bound = "1";
    graph.addEventListener("mouseover", (e) => updateTip(e.target));
    graph.addEventListener("focusin", (e) => updateTip(e.target));
    graph.addEventListener("click", (e) => updateTip(e.target));
  }
};

const renderGithubShowcase = () => {
  renderGithubGraph(githubContribSnapshot);

  const repoGrid = $("#gh-repos");
  if (repoGrid) {
    repoGrid.innerHTML = githubRepos
      .map(
        (repo) => `
      <article class="repo-card glass-surface" data-reveal>
        <div class="repo-card__top">
          <span class="repo-card__name">${escapeHtml(repo.name)}</span>
          <span class="repo-card__lang" style="--lang:${repo.langColor}"><i></i>${escapeHtml(repo.language)}</span>
        </div>
        ${bi("p", "repo-card__desc", repo.description)}
        <div class="repo-card__links">
          <a href="${repo.url}" target="_blank" rel="noopener">
            <span data-i18n="projects.gh.code">Repo</span>
            <i data-lucide="arrow-up-right" aria-hidden="true"></i>
          </a>
          ${
            repo.live
              ? `<a href="${repo.live}" target="_blank" rel="noopener"><span data-i18n="projects.gh.live">Live</span><i data-lucide="external-link" aria-hidden="true"></i></a>`
              : ""
          }
        </div>
      </article>`
      )
      .join("");
  }

  // Trigger wave animation + count-up when GitHub card enters view
  const ghCard = $(".gh-card");
  if (ghCard) {
    const activate = () => {
      ghCard.classList.add("is-animated");
      const totalEl = $("#gh-total-count");
      const targetVal = Number.parseInt(totalEl?.textContent || "0", 10);
      if (totalEl && targetVal > 0 && !reduceMotion) {
        const s = { v: 0 };
        gsap.to(s, {
          v: targetVal,
          duration: 1.25,
          ease: "power2.out",
          onUpdate: () => {
            totalEl.textContent = String(Math.round(s.v));
          },
        });
      }
    };
    if (!("IntersectionObserver" in window) || reduceMotion) {
      activate();
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            activate();
          }
        },
        { threshold: 0.12 }
      );
      obs.observe(ghCard);
    }
  }

  // Live background sync with GitHub contributions & repo count (silent fallback to snapshot)
  fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}?y=last`)
    .then((r) => (r.ok ? r.json() : null))
    .then((live) => {
      if (live?.contributions?.length) renderGithubGraph(live);
    })
    .catch(() => {});
};

/* ============================================================
   LANGUAGE ENGINE
   ============================================================ */
let lenis = null;
let revealObserver = null;
let printBusy = false;

const applyLanguage = (lang, persist = true) => {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;

  $$("[data-i18n]").forEach((el) => {
    if (printBusy && el.dataset.i18n === "nav.cv") return;
    const value = ui[el.dataset.i18n];
    if (value) el.textContent = value[lang];
  });

  $$("[data-en][data-gu]").forEach((el) => {
    const value = el.dataset[lang];
    if (typeof value === "string") el.textContent = value;
  });

  $$("[data-i18n-aria]").forEach((el) => {
    const value = ui[el.dataset.i18nAria];
    if (value) el.setAttribute("aria-label", value[lang]);
  });

  $$("[data-lang-btn]").forEach((btn) => {
    const active = btn.dataset.langBtn === lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  updateCinemaCopy();
  updateLightboxCopy();

  if (persist) {
    try {
      localStorage.setItem("vm-lang", lang);
    } catch (error) {
      /* storage may be blocked — language still works for this session */
    }
  }

  requestAnimationFrame(() => {
    positionTabPill();
    ScrollTrigger.refresh();
  });
};

$$("[data-lang-btn]").forEach((button) => {
  button.addEventListener("click", () => applyLanguage(button.dataset.langBtn));
});

/* ============================================================
   VIDEO PLAYER MANAGER (per-card lazy hydration + 1-click play)
   ============================================================ */
let activeVideoId = null;
let videoCardObserver = null;
let hydrateQueueIndex = 0;

const hydrateVideoCard = (card) => {
  const iframe = card?.querySelector("iframe[data-video-iframe]");
  if (!iframe || iframe.getAttribute("src")) return;
  const box = iframe.closest(".video-player-box");
  const delay = (hydrateQueueIndex++ % 3) * 140;
  window.setTimeout(() => {
    if (iframe.getAttribute("src")) return;
    iframe.addEventListener("load", () => box?.classList.add("is-frame-ready"), { once: true });
    window.setTimeout(() => box?.classList.add("is-frame-ready"), 1800);
    iframe.src = iframe.dataset.src;
  }, delay);
};

const hydrateVideoFrames = () => {
  const firstCard = $("#video-grid .video-card");
  if (firstCard) hydrateVideoCard(firstCard);
};

const initVideoHydration = () => {
  const cards = $$("#video-grid .video-card");
  if (!cards.length) return;
  if (!("IntersectionObserver" in window)) {
    cards.forEach(hydrateVideoCard);
    return;
  }
  videoCardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const card = entry.target;
        const id = card.dataset.id;
        if (entry.isIntersecting) {
          hydrateVideoCard(card);
        } else if (activeVideoId !== id) {
          // Unmount offscreen non-playing Drive iframes to keep scrolling 0-lag & prevent OOPIF compositor artifacts
          const iframe = card.querySelector("iframe[data-video-iframe]");
          const box = card.querySelector(".video-player-box");
          if (iframe && iframe.getAttribute("src")) {
            box?.classList.remove("is-frame-ready");
            iframe.removeAttribute("src");
          }
        }
      });
    },
    { rootMargin: "200px 0px", threshold: 0.05 }
  );
  cards.forEach((card) => videoCardObserver.observe(card));
};

const resetVideoFrame = (id) => {
  if (!id) return;
  const card = $(`.video-card[data-id="${id}"]`);
  const iframe = card?.querySelector("iframe[data-video-iframe]");
  const box = card?.querySelector(".video-player-box");
  card?.classList.remove("is-active");
  if (iframe && iframe.getAttribute("src")) {
    box?.classList.remove("is-frame-ready");
    iframe.addEventListener("load", () => box?.classList.add("is-frame-ready"), { once: true });
    iframe.src = iframe.dataset.src;
  }
};

const stopInlineVideo = () => {
  if (!activeVideoId) return;
  resetVideoFrame(activeVideoId);
  activeVideoId = null;
};

window.addEventListener("blur", () => {
  requestAnimationFrame(() => {
    const el = document.activeElement;
    if (!el || !el.matches || !el.matches("iframe[data-video-iframe]")) return;
    const id = el.dataset.videoIframe;
    if (!id) return;
    if (activeVideoId && activeVideoId !== id) {
      resetVideoFrame(activeVideoId);
    }
    activeVideoId = id;
    $(`.video-card[data-id="${id}"]`)?.classList.add("is-active");
  });
});

const videoGrid = $("#video-grid");
videoGrid.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;
  const card = actionEl.closest(".video-card");
  if (!card) return;
  if (actionEl.dataset.action === "expand") {
    openCinema(card.dataset.id);
  }
});

const initVideoCarousel = () => {
  const dotsWrap = $("#video-carousel-meta .video-dots");
  if (!videoGrid || !dotsWrap) return;
  const dots = $$("span", dotsWrap);
  let ticking = false;
  const syncDots = () => {
    ticking = false;
    const cards = $$(".video-card", videoGrid);
    if (!cards.length) return;
    const center = videoGrid.scrollLeft + videoGrid.clientWidth * 0.45;
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const mid = card.offsetLeft + card.offsetWidth * 0.5;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    dots.forEach((dot, i) => dot.classList.toggle("is-on", i === best));
  };
  videoGrid.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(syncDots);
    },
    { passive: true }
  );
};

/* ============================================================
   CINEMA MODAL
   ============================================================ */
const cinema = $("#cinema");
const cinemaPlayer = $("#cinema-player");
const cinemaTitle = $("#cinema-title");
const cinemaLink = $("#cinema-link");
let cinemaVideo = null;
let lastFocus = null;

const lockScroll = () => {
  document.documentElement.classList.add("modal-open");
  if (lenis) lenis.stop();
};
const unlockScroll = () => {
  if (cinema.open || $("#lightbox").open) return;
  document.documentElement.classList.remove("modal-open");
  if (lenis) lenis.start();
};

function openCinema(id) {
  const video = videos.find((item) => item.id === id);
  if (!video) return;
  stopInlineVideo();
  cinemaVideo = { ...video, isDemo: false };
  lastFocus = document.activeElement;

  cinemaPlayer.innerHTML = `<iframe src="${driveEmbed(video.driveId)}"
      title="${escapeHtml(video.title[currentLang])}"
      allow="autoplay; fullscreen; encrypted-media" allowfullscreen loading="eager"></iframe>`;
  cinemaTitle.textContent = video.title[currentLang];
  cinemaLink.href = driveView(video.driveId);
  cinemaLink.setAttribute("aria-label", `${t("modal.openDrive", currentLang)} — ${video.title[currentLang]}`);

  if (!cinema.open) cinema.showModal();
  lockScroll();
}

const closeCinema = () => cinema.close();

cinema.addEventListener("close", () => {
  cinemaPlayer.innerHTML = "";
  cinemaVideo = null;
  unlockScroll();
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
});

cinema.addEventListener("click", (event) => {
  if (event.target === cinema) closeCinema();
});
$("[data-close-cinema]").addEventListener("click", closeCinema);

const updateCinemaCopy = () => {
  if (!cinemaVideo) return;
  cinemaTitle.textContent = cinemaVideo.title[currentLang];
  if (cinemaVideo.isDemo) {
    cinemaLink.setAttribute("aria-label", `${t("modal.openLive", currentLang)} — Docs Formify`);
  } else {
    cinemaLink.setAttribute("aria-label", `${t("modal.openDrive", currentLang)} — ${cinemaVideo.title[currentLang]}`);
  }
};

/* ============================================================
   LIGHTBOX
   ============================================================ */
const lightbox = $("#lightbox");
const lightboxImg = $("#lightbox-img");
const lightboxCounter = $("#lightbox-counter");
const lightboxCat = $("#lightbox-cat");
const lightboxTitle = $("#lightbox-title");
const lightboxDesc = $("#lightbox-desc");
const lightboxLink = $("#lightbox-link");
const lightboxLabel = $("#lightbox-link-label");
const lightboxStage = $("#lightbox-stage");

const lightboxState = { items: [], index: 0, type: "posts" };

const currentLightboxItem = () => lightboxState.items[lightboxState.index];

const updateLightboxCopy = () => {
  const item = currentLightboxItem();
  if (!item || !lightbox.open) return;

  if (lightboxState.type === "posts") {
    lightboxCat.textContent = item.category[currentLang];
    lightboxTitle.textContent = item.title[currentLang];
    lightboxDesc.textContent = item.summary[currentLang];
    lightboxLink.href = driveView(item.driveId);
    lightboxLabel.textContent = t("modal.openOriginal", currentLang);
  } else {
    lightboxCat.textContent = "Docs Formify";
    lightboxTitle.textContent = item.title[currentLang];
    lightboxDesc.textContent = t("projects.docs.desc", currentLang);
    lightboxLink.href = links.docsFormify;
    lightboxLabel.textContent = t("modal.openLive", currentLang);
  }

  lightboxCounter.textContent = `${lightboxState.index + 1} / ${lightboxState.items.length}`;
  lightboxImg.alt = `${lightboxTitle.textContent} — Ved Mangukiya`;
};

const showLightboxItem = (index) => {
  const items = lightboxState.items;
  if (!items.length) return;
  lightboxState.index = (index + items.length) % items.length;
  const item = currentLightboxItem();

  lightboxImg.src = asset(item.image);
  lightboxImg.alt = item.title[currentLang];
  updateLightboxCopy();

  const prev = items[(lightboxState.index - 1 + items.length) % items.length];
  const next = items[(lightboxState.index + 1) % items.length];
  [prev, next].forEach((neighbour) => {
    if (neighbour) new Image().src = asset(neighbour.image);
  });

  const single = items.length < 2;
  $("[data-lightbox-prev]").hidden = single;
  $("[data-lightbox-next]").hidden = single;
};

const openLightbox = (items, index, type) => {
  lightboxState.items = items;
  lightboxState.type = type;
  lastFocus = document.activeElement;
  if (!lightbox.open) lightbox.showModal();
  lockScroll();
  showLightboxItem(index);
};

const closeLightbox = () => lightbox.close();

lightbox.addEventListener("close", () => {
  unlockScroll();
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
$("[data-close-lightbox]").addEventListener("click", closeLightbox);
$("[data-lightbox-prev]").addEventListener("click", () => showLightboxItem(lightboxState.index - 1));
$("[data-lightbox-next]").addEventListener("click", () => showLightboxItem(lightboxState.index + 1));

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showLightboxItem(lightboxState.index - 1);
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showLightboxItem(lightboxState.index + 1);
  }
});

let swipeStart = null;
lightboxStage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  swipeStart = { x: event.clientX, y: event.clientY, t: Date.now() };
});
lightboxStage.addEventListener("pointerup", (event) => {
  if (!swipeStart || event.pointerType === "mouse") return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  const elapsed = Date.now() - swipeStart.t;
  swipeStart = null;
  if (elapsed > 700 || Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
  showLightboxItem(lightboxState.index + (dx < 0 ? 1 : -1));
});

$("#post-grid").addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-open-post]");
  if (!trigger) return;
  openLightbox(posts, Number(trigger.dataset.openPost), "posts");
});

$("#screens-grid").addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-open-screen]");
  if (!trigger) return;
  openLightbox(webScreens, Number(trigger.dataset.openScreen), "screens");
});

/* ============================================================
   TABS
   ============================================================ */
const tabButtons = $$("[data-tab]");
const tabsEl = $(".tabs");
const tabPill = $(".tabs__pill");

const positionTabPill = () => {
  if (!tabsEl || !tabPill) return;
  const active = tabButtons.find((button) => button.classList.contains("is-active"));
  if (!active) return;
  tabPill.style.width = `${active.offsetWidth}px`;
  tabPill.style.transform = `translateX(${active.offsetLeft}px)`;
  tabsEl.classList.add("is-pill-ready");
};

const animateTabPanel = (panel) => {
  if (reduceMotion || !panel) return;
  const cards = $$(".video-card, .post-card", panel);
  if (!cards.length) return;
  cards.forEach((card) => revealObserver?.unobserve(card));
  gsap.killTweensOf(cards);
  gsap.fromTo(
    cards,
    { y: 16, scale: 0.97, opacity: 0 },
    { y: 0, scale: 1, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" }
  );
};

const setTab = (name, focus = false) => {
  stopInlineVideo();
  let activePanel = null;
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === name;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
    button.tabIndex = isActive ? 0 : -1;
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (panel) panel.hidden = !isActive;
    if (isActive) {
      activePanel = panel;
      if (focus) button.focus();
    }
  });
  positionTabPill();
  animateTabPanel(activePanel);
  ScrollTrigger.refresh();
};

tabButtons.forEach((button) => {
  button.addEventListener("click", () => setTab(button.dataset.tab));
  button.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = tabButtons.indexOf(button);
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + tabButtons.length) % tabButtons.length;
    if (event.key === "ArrowRight") next = (index + 1) % tabButtons.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabButtons.length - 1;
    setTab(tabButtons[next].dataset.tab, true);
  });
});

/* ============================================================
   COPY EMAIL + TOAST
   ============================================================ */
const toastEl = $("#toast");
let toastTimer = null;

const showToast = (message) => {
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
};

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    showToast(t("toast.copied", currentLang));
    return;
  } catch (error) {
    /* fall through to legacy copy */
  }

  try {
    const area = document.createElement("textarea");
    area.value = profile.email;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    showToast(t("toast.copied", currentLang));
  } catch (error) {
    showToast(t("toast.copyFail", currentLang));
  }
};

$$(".js-copy-email").forEach((button) => button.addEventListener("click", copyEmail));

/* ============================================================
   PRINT CV
   ============================================================ */
const buildPrintSheet = () => {
  const year = new Date().getFullYear();
  const videoRows = videos
    .map((video, index) => {
      const url = driveView(video.driveId);
      return `
        <li class="p-video">
          <span class="p-video__num">${String(index + 1).padStart(2, "0")}</span>
          <div class="p-video__body">
            <strong>${escapeHtml(video.title.en)}</strong>
            <span class="p-video__meta">${escapeHtml(video.client)} · ${video.duration} · ${video.fps}fps · ${escapeHtml(
        video.category.en
      )}</span>
            <a href="${url}">${url.replace("https://", "")}</a>
          </div>
        </li>`;
    })
    .join("");

  const postFigures = posts
    .map((post) => {
      const url = driveView(post.driveId);
      return `
        <figure class="p-post">
          <div class="p-post__frame">
            <img class="print-portfolio-img" data-src="${asset(post.image)}" alt="${escapeHtml(
        post.title.en
      )}" loading="lazy" decoding="async" />
          </div>
          <figcaption>
            <strong>${escapeHtml(post.title.en)}</strong>
            <span>${escapeHtml(post.category.en)}</span>
            <a href="${url}">Open in Drive ↗</a>
          </figcaption>
        </figure>`;
    })
    .join("");

  const skillBlocks = skills
    .map(
      (skill) => `
      <div class="p-skill">
        <h3>${escapeHtml(skill.title.en)}</h3>
        <ul>${skill.items.map((item) => `<li>${escapeHtml(item.en)}</li>`).join("")}</ul>
      </div>`
    )
    .join("");

  $("#print-cv").innerHTML = `
    <article class="p-page p-page--one">
      <header class="p-head">
        <div class="p-head__main">
          <h1>Ved Mangukiya</h1>
          <p class="p-role">${escapeHtml(profile.headline)}</p>
        </div>
        <div class="p-head__contact">
          <p>Katargam, Surat, Gujarat · 17 years</p>
          <p><a href="mailto:${profile.email}">${profile.email}</a> · <a href="${profile.phoneHref}">${profile.phoneDisplay}</a></p>
          <p>
            <a href="${links.linkedin}">linkedin.com/in/ved-mangukiya</a> ·
            <a href="${links.github}">github.com/ved-mangukiya</a><br />
            <a href="${links.instagram}">instagram.com/ved_mangukiya08</a> ·
            <a href="${links.x}">x.com/Mangukiya_Ved01</a>
          </p>
        </div>
      </header>

      <div class="p-grid">
        <div class="p-main">
          <section class="p-section">
            <h2>Profile</h2>
            <p class="p-copy">
              17-year-old BBA first-year student in Surat with 7+ years of hands-on computer experience. Fast, accurate
              data entry (~70 WPM), clean Excel / Google Sheets reporting and reliable e-commerce back-office support.
              Also edits programmatic 60fps promo reels, e-commerce product images and social / print brand graphics.
            </p>
            <p class="p-copy p-copy--tight">
              Knows how AI models &amp; agents actually work — works hands-on with Antigravity, Claude Code, Cursor &amp; other AI IDEs as a real-world vibe coder.
            </p>
          </section>

          <section class="p-section">
            <h2>Capabilities</h2>
            ${skillBlocks}
          </section>

          <section class="p-section">
            <h2>Selected projects</h2>
            <div class="p-project">
              <strong>Docs Formify — Creator &amp; frontend developer</strong>
              <p>Client-side document platform: 2,000+ application forms, in-browser photo / signature resizing and PDF compression. <a href="${links.docsFormify}">docs-formify.vercel.app</a></p>
            </div>
            <div class="p-project">
              <strong>Landing pages &amp; AI automation</strong>
              <p>Fast website landing pages for local businesses; AI workflows for document sorting, PDF batch processing and Excel / Sheets reporting.</p>
            </div>
          </section>

          <section class="p-section">
            <h2>Education</h2>
            <div class="p-edu">
              <strong>Bachelor of Business Administration (BBA) — 1st year, pursuing</strong>
              <span>Shree Swami Aatmanand Saraswati Institute of Technology (SSASIT), Surat · GTU</span>
            </div>
            <div class="p-edu">
              <strong>12th Commerce (H.S.C.) — GSEB · 95.31 Percentile Rank (PR)</strong>
              <span>Completed full schooling in English medium</span>
            </div>
          </section>
        </div>

        <aside class="p-side">
          <section class="p-section">
            <h2>Details</h2>
            <dl class="p-details">
              <div><dt>Age</dt><dd>17</dd></div>
              <div><dt>Location</dt><dd>Katargam, Surat, Gujarat</dd></div>
              <div><dt>Availability</dt><dd>Part-time schedule · full-time output · Surat (office)</dd></div>
              <div><dt>Languages</dt><dd>English (fluent, school language)<br />Gujarati (native)<br />Hindi (fluent)</dd></div>
            </dl>
          </section>

          <section class="p-section">
            <h2>Core metrics</h2>
            <div class="p-metrics">
              <div><strong>7+</strong><span>years of computer experience</span></div>
              <div><strong>~70</strong><span>WPM typing speed</span></div>
              <div><strong>95.31</strong><span>12th percentile rank (PR)</span></div>
              <div><strong>6</strong><span>edited videos</span></div>
            </div>
          </section>

          <section class="p-section">
            <h2>Tools</h2>
            <p class="p-copy p-copy--tight">${tools.map((tool) => escapeHtml(tool)).join(" · ")}</p>
          </section>

          <section class="p-section">
            <h2>AI stack &amp; IDEs</h2>
            <ul class="p-ailist">
              ${[...aiTools, ...aiIdes.filter((i) => !aiTools.some((t) => t.slug === i.slug))]
                .map(
                  (tool) =>
                    `<li><img data-src="${asset(
                      `logos/${tool.slug}.svg`
                    )}" width="12" height="12" alt="" loading="lazy" decoding="async" />${escapeHtml(
                      tool.name
                    )}</li>`
                )
                .join("")}
            </ul>
            <p class="p-copy p-copy--tight">
              Real-world vibe coder using Antigravity, Claude Code, Cursor &amp; top AI models — always verified by hand.
            </p>
          </section>

          <section class="p-section">
            <h2>Portfolio links</h2>
            <ul class="p-linklist">
              <li><a href="${links.drive}">Full edited-work folder (Google Drive)</a></li>
              <li><a href="${links.docsFormify}">docs-formify.vercel.app</a></li>
              <li><a href="${links.projectHub}">unifyxproject.netlify.app</a></li>
            </ul>
          </section>

          <section class="p-section">
            <h2>Work style</h2>
            <ul class="p-style">
              <li>Explain the process once — then I handle it regularly and responsibly.</li>
              <li>Clean files and Excel sheets, so there is no repeat or recheck work.</li>
              <li>Full-time output on a part-time schedule: AI speed, human-checked quality.</li>
              <li>On-time delivery with full attention to quality.</li>
            </ul>
          </section>
        </aside>
      </div>

      <footer class="p-foot">
        <span>Ved Mangukiya · <a href="${profile.phoneHref}">${profile.phoneDisplay}</a> · <a href="mailto:${profile.email}">${profile.email}</a></span>
        <span>Portfolio CV · ${year}</span>
      </footer>
    </article>

    <article class="p-page p-page--two">
      <header class="p-pagehead">
        <div>
          <span class="p-kicker">Portfolio</span>
          <h2>Verified Video Edits &amp; Design Portfolio</h2>
        </div>
        <p>Ved Mangukiya · <a href="${profile.phoneHref}">${profile.phoneDisplay}</a><br /><a href="mailto:${profile.email}">${profile.email}</a></p>
      </header>

      <section class="p-sec">
        <h3 class="p-h3">Selected edited videos <span>${videos.length}</span></h3>
        <ol class="p-videos">${videoRows}</ol>
        <p class="p-folder">
          Full folder:
          <a href="${links.drive}">${links.drive.replace("https://", "")}</a>
        </p>
      </section>

      <section class="p-sec">
        <h3 class="p-h3">Edited posts, photos &amp; certificate</h3>
        <div class="p-postgrid">${postFigures}</div>
      </section>

      <footer class="p-foot">
        <span>All links are clickable in this PDF.</span>
        <span>Ved Mangukiya · Katargam, Surat · ${year}</span>
      </footer>
    </article>`;
};

const preparePrintImages = () => {
  const images = $$("#print-cv img[data-src]");
  const loads = images.map((img) => {
    img.loading = "eager";
    if (!img.src) img.src = img.dataset.src;
    if (img.complete && img.naturalWidth) {
      return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    }
    return new Promise((resolve) => {
      const done = () => resolve();
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      if (img.complete) done();
    });
  });
  return Promise.all(loads);
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const printButtons = $$(".js-print");

const setPrintBusy = (busy) => {
  printBusy = busy;
  printButtons.forEach((button) => {
    button.disabled = busy;
    button.classList.toggle("is-busy", busy);
    button.setAttribute("aria-busy", String(busy));
    const label = button.querySelector('[data-i18n="nav.cv"]');
    if (label) label.textContent = t(busy ? "print.preparing" : "nav.cv", currentLang);
  });
};

const handlePrintCV = async () => {
  if (printBusy) return;
  stopInlineVideo();
  setPrintBusy(true);

  try {
    await Promise.race([preparePrintImages(), wait(3000)]);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.print();
  } finally {
    setTimeout(() => setPrintBusy(false), 450);
  }
};

printButtons.forEach((button) => button.addEventListener("click", handlePrintCV));
window.addEventListener("beforeprint", () => {
  preparePrintImages();
});
window.addEventListener("afterprint", () => setPrintBusy(false));

/* ============================================================
   DEMO VIDEO (Docs Formify, local lightweight file)
   ============================================================ */
$("#docs-demo-btn").addEventListener("click", () => {
  const id = "docs-formify-demo";
  let demo = videos.find((video) => video.id === id);
  if (!demo) {
    demo = {
      id,
      driveId: "",
      isDemo: true,
      title: { en: "Docs Formify — 2-minute product demo", gu: "Docs Formify — 2 મિનિટનો ડેમો" },
    };
  }

  stopInlineVideo();
  cinemaVideo = { ...demo, isDemo: true };
  lastFocus = document.activeElement;
  cinemaPlayer.innerHTML = `<video src="${asset("portfolio/videos/docs-formify-demo.mp4")}"
      poster="${asset("portfolio/videos/docs-formify-video.webp")}" controls playsinline preload="metadata"></video>`;
  const videoEl = cinemaPlayer.querySelector("video");
  videoEl.style.cssText = "width:100%;height:100%;object-fit:contain;background:#000;display:block";
  cinemaTitle.textContent = demo.title[currentLang];
  cinemaLink.href = links.docsFormify;
  cinemaLink.setAttribute("aria-label", `${t("modal.openLive", currentLang)} — Docs Formify`);

  if (!cinema.open) cinema.showModal();
  lockScroll();
  videoEl.play().catch(() => {});
});

/* ============================================================
   NAV / SCROLL / MOTION
   ============================================================ */
const initSmoothScroll = () => {
  // Lenis only on desktop pointer devices — touch already feels native
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduceMotion || !finePointer) return;

  lenis = new Lenis({
    duration: 0.85,
    easing: (t) => 1 - Math.pow(1 - t, 3),   // ease-out-cubic — crisp deceleration
    smoothWheel: true,
    wheelMultiplier: 1.0,
    infinite: false,
  });

  // Sync Lenis with GSAP ticker (single RAF loop)
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
};

const scrollToTarget = (target) => {
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, { offset: -76 });
  } else {
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
};

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (!link) return;
  const hash = link.getAttribute("href");
  if (!hash || hash === "#") return;
  const target = document.querySelector(hash);
  if (!target) return;

  if (link.dataset.openTab) {
    setTab(link.dataset.openTab);
    hydrateVideoFrames();
  }
  event.preventDefault();
  scrollToTarget(target);
});

const settleReveal = (targets) => {
  gsap.utils.toArray(targets).forEach((el) => {
    el.style.removeProperty("opacity");
    el.style.removeProperty("visibility");
    el.style.removeProperty("transform");
  });
};

const initMotion = () => {
  if (reduceMotion) return;

  const hero      = $(".hero");
  const heroItems = $$("[data-reveal]", hero);
  const skillsGrid = $("#skills-grid");
  const rest      = $$("[data-reveal]").filter(
    (el) => !hero.contains(el) && !el.classList.contains("skill-card")
  );

  // ── Hero: smooth staggered entrance ──
  gsap.from(heroItems, {
    y: 22, autoAlpha: 0, duration: 0.65, stagger: 0.07, ease: "power3.out",
    clearProps: "transform,opacity,visibility",
  });

  // Staggered chip wave for tools and AI stack
  const chips = $$(".toolstrip__list li, .ai-chip");
  if (chips.length) {
    gsap.from(chips, {
      y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.03, delay: 0.35, ease: "power2.out",
      clearProps: "transform,opacity,visibility",
    });
  }

  // Safety net: ensure items are visible if tab was backgrounded
  window.setTimeout(() => settleReveal([...heroItems, ...chips]), 1600);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible")
      window.setTimeout(() => settleReveal($$("[data-reveal]")), 500);
  });

  if (!("IntersectionObserver" in window)) return;

  // ── Scroll-reveal for every [data-reveal] outside the hero ──
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealObserver.unobserve(entry.target);
      gsap.fromTo(entry.target,
        { y: 24, scale: 0.985, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.62, ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          onComplete: () => settleReveal(entry.target) }
      );
      window.setTimeout(() => settleReveal(entry.target), 1200);
    });
  }, { rootMargin: "0px 0px -4% 0px", threshold: 0.01 });
  rest.forEach((el) => revealObserver.observe(el));

  // ── Section headings: stagger eyebrow → h2 → sub + trigger underline ──
  $$(".section__head").forEach((head) => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        const els = [...entry.target.querySelectorAll(".eyebrow, h2, .section__sub")];
        gsap.fromTo(els,
          { y: 22, rotateX: 14, transformOrigin: "50% 100%", opacity: 0 },
          { y: 0, rotateX: 0, opacity: 1, duration: 0.6, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity",
            onComplete() {
              const h2 = entry.target.querySelector("h2");
              if (h2) h2.classList.add("is-revealed");
            }
          }
        );
      });
    }, { threshold: 0.12 });
    obs.observe(head);
  });

  // ── Skill cards staggered spring reveal ──
  if (skillsGrid) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        const cards = $$(".skill-card", entry.target);
        gsap.fromTo(cards,
          { y: 32, scale: 0.96, rotateX: 12, rotateY: -4, transformOrigin: "50% 80%", opacity: 0 },
          { y: 0, scale: 1, rotateX: 0, rotateY: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "back.out(1.2)",
            clearProps: "transform,opacity",
            onComplete: () => settleReveal(cards) }
        );
      });
    }, { threshold: 0.04 });
    obs.observe(skillsGrid);
  }

  // ── Interactive textured background + scroll-scrubbed depth ──
  const bgGrid = $(".bg-grid");
  const orbOne = $(".bg-orb--one");
  const orbTwo = $(".bg-orb--two");
  if (bgGrid) {
    gsap.to(bgGrid, {
      y: -90,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.5 },
    });
  }
  if (orbOne) {
    gsap.to(orbOne, {
      y: 140,
      x: -60,
      scale: 1.12,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
  }
  if (orbTwo) {
    gsap.to(orbTwo, {
      y: -140,
      x: 70,
      scale: 1.15,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
  }

  // ── 3D Architectural Prism & Orbital Rings driven by scroll ──
  const bgPrism = $("#bg-prism");
  const bgRing1 = $("#bg-ring-1");
  const bgRing2 = $("#bg-ring-2");
  if (bgPrism) {
    gsap.to(bgPrism, {
      rotateX: 158,
      rotateY: 212,
      rotateZ: 45,
      y: 120,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
    });
  }
  if (bgRing1) {
    gsap.to(bgRing1, {
      rotateZ: 180,
      rotateY: 32,
      y: 90,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
  }
  if (bgRing2) {
    gsap.to(bgRing2, {
      rotateZ: -160,
      rotateX: 48,
      y: -110,
      ease: "none",
      scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
    });
  }

  // Interactive pointer response on desktop for orbs + 3D prism (pure GPU)
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && orbOne && orbTwo) {
    const q1x = gsap.quickTo(orbOne, "xPercent", { duration: 0.9, ease: "power2.out" });
    const q1y = gsap.quickTo(orbOne, "yPercent", { duration: 0.9, ease: "power2.out" });
    const q2x = gsap.quickTo(orbTwo, "xPercent", { duration: 1.1, ease: "power2.out" });
    const q2y = gsap.quickTo(orbTwo, "yPercent", { duration: 1.1, ease: "power2.out" });
    const qpx = bgPrism ? gsap.quickTo(bgPrism, "x", { duration: 0.8, ease: "power2.out" }) : null;
    window.addEventListener(
      "pointermove",
      (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        q1x(nx * -6);
        q1y(ny * -5);
        q2x(nx * 6);
        q2y(ny * 5);
        if (qpx) qpx(nx * -24);
      },
      { passive: true }
    );
  }

  // Hero ID card gentle 3D scroll depth
  const idCard = $(".idcard");
  if (idCard && hero) {
    gsap.to(idCard, {
      y: -24,
      rotateX: 4,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    });
  }

  // Docs Formify browser mockup 3D tilt-straighten parallax rise
  const browserMock = $(".docs-card .browser");
  if (browserMock) {
    gsap.fromTo(
      browserMock,
      { y: 24, rotateY: -6, rotateX: 4 },
      {
        y: -14,
        rotateY: 0,
        rotateX: 0,
        ease: "none",
        scrollTrigger: { trigger: ".docs-card", start: "top bottom", end: "center center", scrub: 0.6 },
      }
    );
  }

  // Education timeline sequential slide-in + scroll laser beam
  const eduItems = $$("#education-list li");
  const timelineBeam = $("#timeline-beam");
  if (timelineBeam) {
    gsap.to(timelineBeam, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: "#education-list", start: "top 80%", end: "bottom 45%", scrub: 0.4 },
    });
  }
  if (eduItems.length) {
    const eduObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          eduObs.unobserve(entry.target);
          gsap.fromTo(
            eduItems,
            { x: -16, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.5, stagger: 0.14, ease: "power3.out", clearProps: "transform,opacity" }
          );
        });
      },
      { threshold: 0.15 }
    );
    eduObs.observe($("#education-list"));
  }

  // Contact card 3D perspective rise on scroll entry
  const contactCard = $(".contact__card");
  if (contactCard) {
    gsap.fromTo(
      contactCard,
      { scale: 0.96, y: 22, rotateX: 7, transformOrigin: "50% 100%" },
      {
        scale: 1,
        y: 0,
        rotateX: 0,
        ease: "none",
        scrollTrigger: { trigger: contactCard, start: "top 92%", end: "top 45%", scrub: 0.5 },
      }
    );
  }

  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
};

/* ============================================================
   PROGRESS BAR / COUNTERS / SPOTLIGHT / MEDIA LOADING
   ============================================================ */
const initScrollProgress = () => {
  const bar = $("#scroll-progress");
  if (!bar) return;

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };
  const request = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
};

const initCounters = () => {
  const wrap = $(".idcard__metrics");
  if (!wrap || reduceMotion || !("IntersectionObserver" in window)) return;

  const counters = $$(".metric__num", wrap)
    .map((el) => {
      const end = Number.parseFloat(el.dataset.count);
      if (!Number.isFinite(end)) return null;
      return { el, end,
        decimals: Number(el.dataset.decimals || 0),
        prefix: el.dataset.prefix || "",
        suffix: el.dataset.suffix || "" };
    })
    .filter(Boolean);

  const render = (counter, value) => {
    const plus = counter.suffix ? `<span class="metric__plus">${counter.suffix}</span>` : "";
    counter.el.innerHTML = `${counter.prefix}${value.toFixed(counter.decimals)}${plus}`;
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      // Bounce the metric boxes in first
      gsap.fromTo($$(".metric", entry.target),
        { y: 20, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.08, ease: "back.out(1.6)", clearProps: "transform" }
      );

      // Then roll the numbers up
      counters.forEach((counter) => {
        const state = { value: 0 };
        render(counter, 0);
        gsap.to(state, {
          value: counter.end, duration: 1.4, ease: "power2.out",
          onUpdate: () => render(counter, state.value),
        });
      });
    });
  }, { threshold: 0.35 });

  observer.observe(wrap);
};

const initSpotlight = () => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!finePointer.matches || reduceMotion) return;

  $$(".skill-card, .video-card, .project-card").forEach((card) => {
    card.classList.add("has-spotlight");
    let frame = 0;

    card.addEventListener(
      "pointermove",
      (event) => {
        const rect = card.getBoundingClientRect();
        const mx = ((event.clientX - rect.left) / rect.width) * 100;
        const my = ((event.clientY - rect.top) / rect.height) * 100;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          card.style.setProperty("--mx", `${mx}%`);
          card.style.setProperty("--my", `${my}%`);
          frame = 0;
        });
      },
      { passive: true }
    );

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "0%");
    });
  });

  // Interactive 3D perspective tilt on key desktop cards
  $$(".idcard, .ai-strip--3d, .skill-card, .project-card").forEach((card) => {
    const qRx = gsap.quickTo(card, "rotateX", { duration: 0.35, ease: "power2.out" });
    const qRy = gsap.quickTo(card, "rotateY", { duration: 0.35, ease: "power2.out" });
    card.addEventListener(
      "pointermove",
      (event) => {
        const rect = card.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        qRy(nx * 5);
        qRx(ny * -5);
      },
      { passive: true }
    );
    card.addEventListener("pointerleave", () => {
      qRy(0);
      qRx(0);
    });
  });
};

const markMediaFailed = (img) => {
  img.classList.add("is-failed");
  const holder = img.closest(".video-player-box, .post-card__media, .screen__btn");
  if (holder) holder.classList.add("is-failed");
};

const hydrateMedia = (root = document) => {
  $$("img.js-fade", root).forEach((img) => {
    if (img.dataset.mediaBound) return;
    img.dataset.mediaBound = "1";

    const holder = img.closest(".video-player-box, .post-card__media, .screen__btn");
    const reveal = () => {
      if (img.classList.contains("is-failed")) return;
      img.classList.add("is-loaded");
      if (holder) holder.classList.add("is-loaded");
    };

    const settleIfReady = () => {
      if (img.complete && img.naturalWidth > 0) reveal();
    };

    settleIfReady();
    img.addEventListener("load", reveal, { once: true });
    if (typeof img.decode === "function") img.decode().then(reveal).catch(() => {});
    requestAnimationFrame(settleIfReady);
    window.setTimeout(settleIfReady, 1500);

    let triedFallback = false;
    img.addEventListener("error", () => {
      const driveId = img.dataset.driveId;
      if (!triedFallback && driveId) {
        triedFallback = true;
        img.removeAttribute("srcset");
        img.src = driveThumb(driveId, Number(img.dataset.driveSize) || 600);
        return;
      }
      markMediaFailed(img);
    });
  });
};

const initNavState = () => {
  const sections = $$("main section[id]");
  const navLinks = $$(".nav a");
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
};

const initMisc = () => {
  $("#year").textContent = new Date().getFullYear();

  // Warm the print thumbnails once the page is idle.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1600));
  idle(() => preparePrintImages(), { timeout: 3500 });

  positionTabPill();
  if (document.fonts?.ready) document.fonts.ready.then(positionTabPill);

  window.addEventListener("resize", () => {
    positionTabPill();
    ScrollTrigger.refresh();
  });
};

/* ============================================================
   BOOT
   ============================================================ */
initLiquidGlassLens();
renderTools();
renderAiTools();
renderVideos();
renderPosts();
renderSkills();
renderEducation();
renderScreens();
renderGithubShowcase();
buildPrintSheet();
refreshIcons();
hydrateMedia();
applyLanguage(currentLang, false);
positionTabPill();

initSmoothScroll();
initVideoHydration();
initVideoCarousel();
initMotion();
initScrollProgress();
initCounters();
initSpotlight();
initNavState();
initMisc();

// Expose a tiny helper for manual QA in the console.
window.__portfolio = { videos, posts, extractDriveId, setTab };
