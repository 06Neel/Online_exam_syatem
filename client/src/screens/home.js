import { h, mount, themeSwitch } from "../ui.js";
import { store, save } from "../state.js";
import { go } from "../main.js";
import { request } from "../net.js";
import { PRACTICE_TOPICS } from "../../../shared/units.js";
import { icon } from "../icons.js";

export const title = "Home";

export function render(root) {
  let factsPool = [];
  let factIndex = 0;

  const tickerText = h(
    "span",
    { class: "ticker-text" },
    "Welcome to Python Adventure — mistakes welcome here.",
  );

  function updateFact(text) {
    if (text) {
      // Strip any emojis from facts if present
      const clean = text
        .replace(
          /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu,
          "",
        )
        .trim();
      tickerText.textContent = clean;
    }
  }

  function shuffleFact() {
    if (!factsPool.length) return;
    factIndex = (factIndex + 1) % factsPool.length;
    updateFact(factsPool[factIndex]);
  }

  request("/api/facts")
    .then((d) => {
      factsPool = [...(d.bugs || []), ...(d.didYouKnow || [])];
      if (factsPool.length) {
        factsPool.sort(() => Math.random() - 0.5);
        updateFact(factsPool[0]);
      }
    })
    .catch(() => {});

  // Fast game code join input
  const codeInput = h("input", {
    type: "text",
    maxlength: "4",
    placeholder: "E.G. K7PD",
    class: "box-code-input",
    "aria-label": "Enter 4-character game code",
    autocomplete: "off",
    spellcheck: "false",
    value: store.code || "",
    onInput: (e) => {
      e.target.value = e.target.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 4);
    },
    onKeyDown: (e) => {
      if (e.key === "Enter") handleJoin();
    },
  });

  function handleJoin() {
    const code = codeInput.value.trim().toUpperCase();
    if (code.length === 4) {
      save({ code });
      go(`#/join?code=${code}`);
    } else {
      go("#/join");
    }
  }

  const soundBtn = h(
    "button",
    {
      class: "btn small",
      "aria-label": "Toggle sound effects",
      onClick: (e) => {
        const on = !store.soundOn;
        save({ soundOn: on });
        e.currentTarget.textContent = on ? "On" : "Off";
      },
    },
    store.soundOn === false ? "Off" : "On",
  );

  mount(
    root,
    h(
      "div",
      { class: "screen home-screen" },

      // ========================================================
      // 1. PROMINENT HEADER WITH LARGE VECTOR LOGO (NO EMOJIS)
      // ========================================================
      h(
        "header",
        { class: "home-header" },
        h(
          "div",
          { class: "home-brand" },
          h("img", {
            src: "/favicon.svg",
            alt: "Python Adventure Logo",
            class: "home-brand-logo",
          }),
          h(
            "div",
            { class: "home-brand-info" },
            h(
              "div",
              { class: "home-brand-title-wrap" },
              h("h1", { class: "home-title" }, "Python Adventure"),
              h("span", { class: "home-badge" }, "Interactive Arcade"),
            ),
            h(
              "p",
              { class: "home-subtitle" },
              "Learn Python by playing — zero scary marks, promise.",
            ),
          ),
        ),
        h(
          "div",
          { class: "home-header-chips" },
          h("span", { class: "chip" }, icon("target", 15), " 7 Levels"),
          h("span", { class: "chip" }, icon("zap", 15), " 84 Questions"),
          h("span", { class: "chip boss" }, icon("crown", 15), " Boss Battles"),
          h(
            "span",
            { class: "chip refresher" },
            icon("users", 15),
            " Solo & Live",
          ),
        ),
      ),

      // ========================================================
      // 2. LIVE PYTHON FACT BANNER (SVG ICONS)
      // ========================================================
      h(
        "div",
        { class: "home-ticker-banner" },
        h(
          "div",
          { class: "ticker-header-row" },
          h(
            "div",
            { class: "row", style: { gap: "8px", alignItems: "center" } },
            icon("lightbulb", 16),
            h("span", { class: "ticker-badge" }, "DID YOU KNOW?"),
          ),
          h(
            "button",
            {
              class: "ticker-shuffle-btn",
              title: "Show another insight",
              "aria-label": "Next tip",
              onClick: shuffleFact,
            },
            icon("shuffle", 13),
            " Next Tip",
          ),
        ),
        tickerText,
      ),

      // ========================================================
      // 3. MAIN ACTION BOXES IN ROWS AND COLUMNS (2x2 GRID)
      // ========================================================
      h(
        "div",
        { class: "home-cards-grid-2x2" },

        // ---------- BOX 1 (Row 1, Col 1): JOIN LIVE GAME ----------
        h(
          "div",
          { class: "card card-featured home-action-card" },
          h(
            "div",
            { class: "action-card-header" },
            h("span", { class: "action-card-icon" }, icon("gamepad", 34)),
            h(
              "span",
              { class: "action-pill live-pill" },
              "CLASSROOM MULTIPLAYER",
            ),
          ),
          h("h2", { class: "action-card-title" }, "Join a Live Game"),
          h(
            "p",
            { class: "muted action-card-desc" },
            "Your teacher has given a 4-character code. Hop in with a fun nickname — real name optional. Compete in real time and tackle boss questions together.",
          ),
          h(
            "div",
            { class: "action-join-bar" },
            codeInput,
            h(
              "button",
              {
                class: "btn primary big action-card-btn action-join-btn",
                onClick: handleJoin,
              },
              store.code
                ? `Join as ${store.nickname || "Player"}`
                : "Enter Game Code",
              " →",
            ),
          ),
          store.nickname
            ? h(
                "p",
                {
                  class: "action-card-note row",
                  style: { gap: "6px", alignItems: "center" },
                },
                icon("user", 14),
                h(
                  "span",
                  null,
                  "Welcome back, ",
                  h("b", null, store.nickname),
                  " · Code ready?",
                ),
              )
            : h(
                "p",
                { class: "action-card-note" },
                "No student accounts or passwords required. 100% instant access.",
              ),
        ),

        // ---------- BOX 2 (Row 1, Col 2): SOLO PRACTICE ----------
        h(
          "div",
          { class: "card card-interactive home-action-card" },
          h(
            "div",
            { class: "action-card-header" },
            h("span", { class: "action-card-icon" }, icon("compass", 34)),
            h("span", { class: "action-pill solo-pill" }, "SELF-PACED MASTERY"),
          ),
          h("h2", { class: "action-card-title" }, "Practice On Your Own"),
          h(
            "p",
            { class: "muted action-card-desc" },
            "Private mode: no leaderboard, unlimited retries, and questions from the levels you pick — never asked twice. Study at your own pace with full solution explanations.",
          ),
          h(
            "div",
            { class: "action-feature-pills" },
            h(
              "span",
              { class: "sub-pill" },
              icon("target", 13),
              " Pick Any Units 1–7",
            ),
            h(
              "span",
              { class: "sub-pill" },
              icon("clock", 13),
              " Custom Timers",
            ),
            h(
              "span",
              { class: "sub-pill" },
              icon("refreshCw", 13),
              " Infinite Retries",
            ),
          ),
          h(
            "button",
            {
              class: "btn big block action-card-btn",
              onClick: () => go("#/practice"),
            },
            "Start Solo Practice Arena →",
          ),
          h(
            "p",
            { class: "action-card-note" },
            "Every question gives step-by-step code output and hints.",
          ),
        ),

        // ---------- BOX 3 (Row 2, Col 1): TEACHER PORTAL ----------
        h(
          "div",
          { class: "card card-interactive home-action-card" },
          h(
            "div",
            { class: "action-card-header" },
            h("span", { class: "action-card-icon" }, icon("graduationCap", 34)),
            h(
              "span",
              { class: "action-pill teacher-pill" },
              "EDUCATOR DASHBOARD",
            ),
          ),
          h("h2", { class: "action-card-title" }, "Teacher Portal"),
          h(
            "p",
            { class: "muted action-card-desc" },
            "The control tower for educators. Create custom quizzes, run live class sessions, watch live student accuracy in real time, and download analytics reports.",
          ),
          h(
            "div",
            { class: "action-feature-pills" },
            h(
              "span",
              { class: "sub-pill" },
              icon("chart", 13),
              " Live Class Telemetry",
            ),
            h(
              "span",
              { class: "sub-pill" },
              icon("fileText", 13),
              " Quiz Wizard",
            ),
            h(
              "span",
              { class: "sub-pill" },
              icon("download", 13),
              " CSV Reports",
            ),
          ),
          h(
            "button",
            {
              class: "btn ghost big block action-card-btn",
              onClick: () => go("#/teacher/login"),
            },
            "Open Teacher Dashboard →",
          ),
          h(
            "p",
            { class: "action-card-note" },
            "Passcode-protected educator suite with question bank manager.",
          ),
        ),

        // ---------- BOX 4 (Row 2, Col 2): CONTROLS & BOSS ARENA ----------
        h(
          "div",
          { class: "card card-interactive home-action-card" },
          h(
            "div",
            { class: "action-card-header" },
            h("span", { class: "action-card-icon" }, icon("crown", 34)),
            h(
              "span",
              { class: "action-pill settings-pill" },
              "AUDIO & BOSS ARENA",
            ),
          ),
          h("h2", { class: "action-card-title" }, "Settings & Grand Challenge"),
          h(
            "div",
            { class: "box-settings-panel" },
            h(
              "div",
              { class: "spread", style: { padding: "8px 0" } },
              h(
                "span",
                {
                  class: "row",
                  style: { fontWeight: "600", fontSize: "0.95rem", gap: "8px" },
                },
                icon("volume2", 16),
                "Sound effects",
              ),
              soundBtn,
            ),
            themeSwitch("Light mode", { margin: "4px 0 8px" }),
          ),
          h(
            "button",
            {
              class: "btn big block action-card-btn boss-action-btn",
              onClick: () => {
                save({
                  practiceConfig: {
                    ...store.practiceConfig,
                    units: [1, 2, 3, 4, 5, 6, 7],
                    difficulty: "mixed",
                  },
                });
                go("#/practice");
              },
            },
            icon("crown", 16),
            " Launch 84-Question Boss Exam →",
          ),
          h(
            "p",
            { class: "action-card-note" },
            "Mixes all 7 units with streak bonuses and boss achievement badges.",
          ),
        ),
      ),

      // ========================================================
      // 4. PLATFORM STATS ROW (4 EXPANSIVE COLUMNS - SVG ICONS)
      // ========================================================
      h(
        "div",
        { class: "home-stats-deck" },
        h(
          "div",
          { class: "stat-tile" },
          h("span", { class: "stat-tile-icon" }, icon("zap", 24)),
          h("span", { class: "stat-tile-number" }, "84"),
          h("span", { class: "stat-tile-label" }, "Hand-written questions"),
          h(
            "span",
            { class: "stat-tile-sub" },
            "Tested for Python 3 beginners",
          ),
        ),
        h(
          "div",
          { class: "stat-tile" },
          h("span", { class: "stat-tile-icon" }, icon("target", 24)),
          h("span", { class: "stat-tile-number" }, "7"),
          h("span", { class: "stat-tile-label" }, "Core syllabus units"),
          h(
            "span",
            { class: "stat-tile-sub" },
            "Setup through data structures",
          ),
        ),
        h(
          "div",
          { class: "stat-tile" },
          h("span", { class: "stat-tile-icon" }, icon("award", 24)),
          h("span", { class: "stat-tile-number" }, "10+"),
          h("span", { class: "stat-tile-label" }, "Badges to unlock"),
          h("span", { class: "stat-tile-sub" }, "Streaks, speed & boss honors"),
        ),
        h(
          "div",
          { class: "stat-tile" },
          h("span", { class: "stat-tile-icon" }, icon("shieldCheck", 24)),
          h("span", { class: "stat-tile-number" }, "0%"),
          h("span", { class: "stat-tile-label" }, "Negative pressure"),
          h("span", { class: "stat-tile-sub" }, "Mistakes welcome here always"),
        ),
      ),

      // ========================================================
      // 5. CURRICULUM EXPLORER IN ROWS AND COLUMNS (4x2 GRID)
      // ========================================================
      h(
        "div",
        { class: "home-curriculum-deck" },
        h(
          "div",
          { class: "home-levels-header" },
          h(
            "div",
            null,
            h(
              "h2",
              { class: "row", style: { gap: "10px", alignItems: "center" } },
              icon("bookOpen", 22),
              "Explore the 7 Python Levels",
            ),
            h(
              "p",
              { class: "muted small" },
              "Structured curriculum from your first print statement to nested data structures. Click any unit to practice.",
            ),
          ),
          h(
            "button",
            {
              class: "btn ghost",
              onClick: () => {
                save({
                  practiceConfig: {
                    ...store.practiceConfig,
                    units: [1, 2, 3, 4, 5, 6, 7],
                  },
                });
                go("#/practice");
              },
            },
            "Practice All 7 Levels →",
          ),
        ),
        h(
          "div",
          { class: "curriculum-grid-4x2" },
          // 7 Syllabus Units
          PRACTICE_TOPICS.map((t) =>
            h(
              "div",
              {
                class: "level-card-tile",
                onClick: () => {
                  save({
                    practiceConfig: { ...store.practiceConfig, units: [t.id] },
                  });
                  go("#/practice");
                },
              },
              h(
                "div",
                { class: "level-card-top" },
                h("span", { class: "level-card-unit" }, `Unit ${t.id}`),
                h("span", { class: "level-card-badge" }, "12 Qs"),
              ),
              h(
                "div",
                { class: "level-card-body" },
                h(
                  "span",
                  { class: "level-card-icon" },
                  icon(t.icon || "terminal", 28),
                ),
                h(
                  "div",
                  { class: "level-card-meta" },
                  h("div", { class: "level-card-title" }, t.name),
                  h("div", { class: "level-card-desc" }, t.desc),
                ),
              ),
              h(
                "div",
                { class: "level-card-footer" },
                h("span", { class: "level-card-link" }, "Start Unit →"),
              ),
            ),
          ),
          // 8th Card: The Grand Boss Arena
          h(
            "div",
            {
              class: "level-card-tile boss-card-tile",
              onClick: () => {
                save({
                  practiceConfig: {
                    ...store.practiceConfig,
                    units: [1, 2, 3, 4, 5, 6, 7],
                    difficulty: "mixed",
                  },
                });
                go("#/practice");
              },
            },
            h(
              "div",
              { class: "level-card-top" },
              h(
                "span",
                {
                  class: "level-card-unit boss-tag row",
                  style: { gap: "6px", alignItems: "center" },
                },
                icon("crown", 14),
                "Boss Arena",
              ),
              h("span", { class: "level-card-badge boss-badge" }, "84 Qs"),
            ),
            h(
              "div",
              { class: "level-card-body" },
              h("span", { class: "level-card-icon" }, icon("trophy", 28)),
              h(
                "div",
                { class: "level-card-meta" },
                h("div", { class: "level-card-title" }, "The Final Boss"),
                h(
                  "div",
                  { class: "level-card-desc" },
                  "Comprehensive challenge mixing all 7 units with streak bonuses",
                ),
              ),
            ),
            h(
              "div",
              { class: "level-card-footer" },
              h(
                "span",
                { class: "level-card-link boss-link" },
                "Challenge All →",
              ),
            ),
          ),
        ),
      ),

      // ========================================================
      // 6. FEATURES ROW (4 CARDS - SVG ICONS)
      // ========================================================
      h(
        "div",
        { class: "home-features-deck" },
        h(
          "div",
          { class: "feature-item" },
          h("span", { class: "feature-item-icon" }, icon("shieldCheck", 26)),
          h(
            "div",
            null,
            h("h4", null, "Zero Negative Marks"),
            h(
              "p",
              { class: "muted small" },
              "Learning should feel empowering. Every wrong answer provides a detailed breakdown of what actually happened.",
            ),
          ),
        ),
        h(
          "div",
          { class: "feature-item" },
          h("span", { class: "feature-item-icon" }, icon("code", 26)),
          h(
            "div",
            null,
            h("h4", null, "Authentic Python Code"),
            h(
              "p",
              { class: "muted small" },
              "No pseudocode or trick syntax. Questions reflect real Python 3 semantics, type behaviors, and slice mechanics.",
            ),
          ),
        ),
        h(
          "div",
          { class: "feature-item" },
          h("span", { class: "feature-item-icon" }, icon("award", 26)),
          h(
            "div",
            null,
            h("h4", null, "Badges & Streaks"),
            h(
              "p",
              { class: "muted small" },
              "Earn achievements like First Blood, Hot Streak, and Speed Demon as you progress through challenges.",
            ),
          ),
        ),
        h(
          "div",
          { class: "feature-item" },
          h("span", { class: "feature-item-icon" }, icon("zap", 26)),
          h(
            "div",
            null,
            h("h4", null, "Instant, Zero-Login Access"),
            h(
              "p",
              { class: "muted small" },
              "Students never have to create accounts, remember passwords, or give up personal data to start learning.",
            ),
          ),
        ),
      ),

      // ========================================================
      // 7. FOOTER
      // ========================================================
      h(
        "footer",
        { class: "home-footer" },
        h(
          "div",
          { class: "spread", style: { flexWrap: "wrap", gap: "12px" } },
          h(
            "span",
            { class: "muted small" },
            "Python Adventure · 7 levels · 84 questions · Free & open-source Python learning",
          ),
          h(
            "div",
            { class: "row", style: { gap: "14px" } },
            h("a", { class: "muted small", href: "#/join" }, "Join Game"),
            h(
              "a",
              { class: "muted small", href: "#/practice" },
              "Solo Practice",
            ),
            h(
              "a",
              { class: "muted small", href: "#/teacher/login" },
              "Teacher Login",
            ),
          ),
        ),
      ),
    ),
  );
}
