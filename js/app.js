/**
 * Canyu Zhao — Minimal Page Renderer
 * Reads structured entries from window.SITE_DATA (js/data.js).
 */

(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) return;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightSelf(authors) {
    return escapeHtml(authors).replace(
      /(Canyu Zhao\*?)/g,
      '<span class="author-self">$1</span>'
    );
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("copyToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2000);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    showToast(label || "Copied");
  }

  /* Click-to-copy email links (keeps mailto fallback on right-click / cmd-click) */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-copy-email]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const email = link.getAttribute("data-copy-email");
    copyText(email, "Copied " + email);
  });

  /* ========================================================================
     RESEARCH PAGE
     ======================================================================== */
  const FILTERS = [
    { id: "all", label: "All" },
    { id: "first", label: "First / Co-First" },
    { id: "Diffusion", label: "Diffusion" },
    { id: "VLM", label: "VLM" },
    { id: "Robotics", label: "Robotics" },
    { id: "3D Display", label: "3D Display" }
  ];

  let activeFilter = "all";

  function filterPubs(filterId) {
    return data.publications.filter((pub) => {
      if (filterId === "all") return true;
      if (filterId === "first") return Boolean(pub.firstAuthor);
      return Array.isArray(pub.categories) && pub.categories.includes(filterId);
    });
  }

  function formatLinkLabel(raw) {
    const map = {
      arXiv: "Paper",
      Paper: "Paper",
      DOI: "DOI",
      Code: "Code",
      Project: "Project Page",
      Scholar: "Scholar"
    };
    return map[raw] || raw;
  }

  function renderFigure(figure, title) {
    if (!figure) return "";
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(figure);
    if (isVideo) {
      return `<figure class="pub-figure"><video src="${escapeHtml(figure)}" autoplay loop muted playsinline></video></figure>`;
    }
    return `<figure class="pub-figure"><img src="${escapeHtml(figure)}" alt="${escapeHtml(title)}" loading="lazy" /></figure>`;
  }

  function renderResearchPage() {
    const filterBar = document.getElementById("filterBar");
    const listEl = document.getElementById("researchList");
    const summaryEl = document.getElementById("pubSummary");
    if (!filterBar || !listEl) return;

    function drawFilters() {
      filterBar.innerHTML = FILTERS.map((f) => {
        const isActive = f.id === activeFilter;
        return `<button type="button" class="label filter-link ${
          isActive ? "is-active" : ""
        }" data-filter="${escapeHtml(f.id)}">${escapeHtml(f.label)}</button>`;
      }).join("");

      filterBar.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeFilter = btn.getAttribute("data-filter");
          drawFilters();
          drawList();
        });
      });
    }

    function drawList() {
      const pubs = filterPubs(activeFilter);
      if (summaryEl) {
        summaryEl.textContent =
          pubs.length === data.publications.length
            ? `${pubs.length} papers`
            : `${pubs.length} of ${data.publications.length} papers`;
      }

      listEl.innerHTML = pubs
        .map((pub) => {
          const primaryUrl = pub.links && pub.links[0] ? pub.links[0].url : null;
          const hasFigure = Boolean(pub.figure);

          const roleLabel = pub.firstAuthor
            ? /^Canyu Zhao\b/.test(pub.authors)
              ? "First Author"
              : "Co-First Author"
            : null;

          const metaParts = [pub.venue];
          if (pub.award) metaParts.push(pub.award);
          if (roleLabel) metaParts.push(roleLabel);

          const actionLinks = (pub.links || [])
            .map(
              (l) =>
                `<a class="label" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                  formatLinkLabel(l.label)
                )} ↗</a>`
            )
            .join("");

          const bibBtn = pub.bibtex
            ? `<button type="button" class="label" data-bib-toggle="${escapeHtml(pub.id)}" aria-expanded="false">BibTeX</button>`
            : "";

          const bibDrawer = pub.bibtex
            ? `<div class="bibtex-drawer" id="bib-${escapeHtml(pub.id)}" hidden>
                 <div class="bibtex-top">
                   <span class="label">BibTeX</span>
                   <button type="button" class="label" data-bib-copy="${escapeHtml(pub.id)}">Copy</button>
                 </div>
                 <pre class="bibtex-pre">${escapeHtml(pub.bibtex)}</pre>
               </div>`
            : "";

          if (hasFigure) {
            return `
            <li class="research-item has-figure" id="pub-${escapeHtml(pub.id)}">
              <div class="pub-text">
                <h2 class="pub-title">${
                  primaryUrl
                    ? `<a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.title)}</a>`
                    : escapeHtml(pub.title)
                }</h2>
                <p class="label pub-meta-inline">${escapeHtml(metaParts.join(" · "))}</p>
                <p class="pub-authors">${highlightSelf(pub.authors)}</p>
                <p class="pub-summary">${escapeHtml(pub.blurb || pub.abstract || "")}</p>
                <div class="pub-links">${actionLinks}${bibBtn}</div>
                ${bibDrawer}
              </div>
              ${renderFigure(pub.figure, pub.title)}
            </li>`;
          }

          return `
          <li class="research-item" id="pub-${escapeHtml(pub.id)}">
            <div class="pub-side">
              <span class="label">${escapeHtml(pub.venue)}</span>
              ${pub.award ? `<span class="label pub-award">${escapeHtml(pub.award)}</span>` : ""}
              ${roleLabel ? `<span class="label">${escapeHtml(roleLabel)}</span>` : ""}
            </div>
            <div class="pub-text">
              <h2 class="pub-title">${
                primaryUrl
                  ? `<a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.title)}</a>`
                  : escapeHtml(pub.title)
              }</h2>
              <p class="pub-authors">${highlightSelf(pub.authors)}</p>
              ${pub.blurb ? `<p class="pub-summary">${escapeHtml(pub.blurb)}</p>` : ""}
              <div class="pub-links">${actionLinks}${bibBtn}</div>
              ${bibDrawer}
            </div>
          </li>`;
        })
        .join("");

      listEl.querySelectorAll("[data-bib-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-bib-toggle");
          const drawer = document.getElementById("bib-" + id);
          if (!drawer) return;
          const willOpen = drawer.hasAttribute("hidden");
          if (willOpen) {
            drawer.removeAttribute("hidden");
          } else {
            drawer.setAttribute("hidden", "");
          }
          btn.setAttribute("aria-expanded", String(willOpen));
        });
      });

      listEl.querySelectorAll("[data-bib-copy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-bib-copy");
          const pub = data.publications.find((p) => p.id === id);
          if (pub && pub.bibtex) copyText(pub.bibtex, "Copied BibTeX");
        });
      });
    }

    drawFilters();
    drawList();
  }

  /* ========================================================================
     BACKGROUND / CV PAGE
     ======================================================================== */
  function renderCVPage() {
    const interestsEl = document.getElementById("cvInterests");
    const eduEl = document.getElementById("cvEducation");
    const awardsEl = document.getElementById("cvAwards");
    const projectsEl = document.getElementById("cvProjects");

    if (interestsEl) {
      interestsEl.innerHTML = data.researchInterests
        .map(
          (item) => `
          <div class="cv-entry">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </div>`
        )
        .join("");
    }

    if (eduEl) {
      eduEl.innerHTML = data.education
        .map(
          (e) => `
          <div class="cv-entry">
            <h3>${escapeHtml(e.degree)}</h3>
            <p class="label cv-entry-meta">${escapeHtml(e.institution)} · ${escapeHtml(e.period)}</p>
            ${e.details ? `<p class="cv-note">${escapeHtml(e.details)}</p>` : ""}
          </div>`
        )
        .join("");
    }

    if (awardsEl) {
      awardsEl.innerHTML = data.awards
        .map(
          (a) => `
          <div class="award-entry">
            <span class="label">${escapeHtml(a.year)}</span>
            <div>
              <strong>${escapeHtml(a.title)}</strong>
              <span class="award-org">${escapeHtml(a.org)}</span>
            </div>
          </div>`
        )
        .join("");
    }

    if (projectsEl) {
      projectsEl.innerHTML = data.projects
        .map(
          (proj) => `
          <div class="cv-entry">
            <h3>${escapeHtml(proj.title)}: ${escapeHtml(proj.subtitle)}</h3>
            <p class="label cv-entry-meta">${escapeHtml(proj.period)}</p>
            <p>${escapeHtml(proj.description)}</p>
            ${
              proj.links && proj.links.length
                ? `<div class="pub-links">${proj.links
                    .map(
                      (l) =>
                        `<a class="label" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                          l.label
                        )} ↗</a>`
                    )
                    .join("")}</div>`
                : ""
            }
          </div>`
        )
        .join("");
    }
  }

  const page = document.body.getAttribute("data-page");
  if (page === "research") renderResearchPage();
  if (page === "cv") renderCVPage();
})();
