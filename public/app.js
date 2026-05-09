(() => {
  const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const DAY_LABELS  = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const raw = window.SCHEDULE_CONFIG || {};

  const parseDays = (s) =>
    String(s || "")
      .split(",")
      .map(x => x.trim())
      .filter(Boolean)
      .map(x => WEEKDAY_MAP[x.charAt(0).toUpperCase() + x.slice(1, 3).toLowerCase()])
      .filter(n => n !== undefined);

  const parseAnchor = (s) => {
    const [y, m, d] = String(s).split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  const config = {
    fixed:       parseDays(raw.fixedWorkdays),
    alternating: parseDays(raw.alternatingWorkdays),
    anchor:      parseAnchor(raw.anchorDate || "2026-05-13"),
    weekStart:   WEEKDAY_MAP[raw.weekStart] ?? 0,
  };

  const daysBetween = (a, b) => {
    const ms =
      Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    return Math.round(ms / 86400000);
  };

  const isWorkday = (date) => {
    const dow = date.getDay();
    if (config.fixed.includes(dow)) return true;
    if (config.alternating.includes(dow)) {
      return ((daysBetween(config.anchor, date) % 14) + 14) % 14 === 0;
    }
    return false;
  };

  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  // --- Banner ---
  const updateBanner = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const todayWork = isWorkday(today);
    const tmrWork   = isWorkday(tomorrow);

    const todayEl = document.getElementById("today-status");
    todayEl.textContent = todayWork ? "You work today" : "You're off today";
    todayEl.classList.toggle("work", todayWork);
    todayEl.classList.toggle("off", !todayWork);

    document.getElementById("tomorrow-status").textContent =
      tmrWork ? "You work tomorrow" : "You're off tomorrow";

    document.getElementById("today-date").textContent =
      today.toLocaleDateString(undefined, {
        weekday: "long", month: "long", day: "numeric", year: "numeric",
      });
  };

  // --- Calendar ---
  const today = new Date();

  const renderMonth = (year, month) => {
    const section = document.createElement("section");
    section.className = "month";

    const heading = document.createElement("h2");
    heading.textContent = new Date(year, month, 1).toLocaleString(undefined, {
      month: "long", year: "numeric",
    });
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "grid";

    const rotatedLabels = [];
    for (let i = 0; i < 7; i++) {
      rotatedLabels.push(DAY_LABELS[(config.weekStart + i) % 7]);
    }
    for (const lbl of rotatedLabels) {
      const h = document.createElement("div");
      h.className = "dow";
      h.textContent = lbl;
      grid.appendChild(h);
    }

    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay - config.weekStart + 7) % 7;
    for (let i = 0; i < offset; i++) {
      const blank = document.createElement("div");
      blank.className = "day blank";
      grid.appendChild(blank);
    }

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const cell = document.createElement("div");
      cell.className = "day";
      if (isWorkday(date)) cell.classList.add("work");
      if (sameDay(date, today)) cell.classList.add("today");
      cell.textContent = d;
      grid.appendChild(cell);
    }

    section.appendChild(grid);
    return section;
  };

  // --- Infinite scroll ---
  const calendar = document.getElementById("calendar");
  const sentinel = document.getElementById("sentinel");

  let cursorYear  = today.getFullYear();
  let cursorMonth = today.getMonth();

  const appendNextMonth = () => {
    calendar.appendChild(renderMonth(cursorYear, cursorMonth));
    cursorMonth += 1;
    if (cursorMonth > 11) { cursorMonth = 0; cursorYear += 1; }
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        for (let i = 0; i < 3; i++) appendNextMonth();
      }
    }
  }, { rootMargin: "400px" });

  // Initial render
  updateBanner();
  for (let i = 0; i < 6; i++) appendNextMonth();
  observer.observe(sentinel);
})();
