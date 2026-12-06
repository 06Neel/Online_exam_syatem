import { h, mount, toast, themeSwitch } from "../ui.js";
import { getActive, clearActive } from "../game/session.js";
import { enterSession } from "../game/enterSession.js";
import { store, save } from "../state.js";
import { go } from "../main.js";
import { fmtMarks } from "../../../shared/scoring.js";
import { UI_TIMINGS, FX } from "../constants.js";
import { icon } from "../icons.js";
import { copyText } from "../qrcodeUi.js";

export const title = "Lobby";

let unsubs = [];
let resuming = false;

const PYTHON_LOBBY_FACTS = [
  "Python was named after British comedy group Monty Python, not the snake.",
  "Indentation in Python isn't just style - it defines the code structure.",
  "In Python, everything is an object: functions, integers, and even modules.",
  "Python 3.0 was released in 2008 and introduced cleaner Unicode and division.",
  "List comprehensions are faster than manual loops because they run in optimized C.",
];

export function render(root) {
  const active = getActive();
  if (!active) {
    // a reload in the lobby: quietly rejoin so the student keeps their seat
    if (store.code && store.nickname && !resuming) {
      resuming = true;
      mount(
        root,
        h(
          "div",
          { class: "screen lobby-screen" },
          h(
            "div",
            { class: "card center", style: { padding: "40px" } },
            h("h1", { class: "muted" }, "Reconnecting to lobby…"),
          ),
        ),
      );
      enterSession({
        code: store.code,
        nickname: store.nickname,
        team: store.team,
      })
        .then(() => {
          resuming = false;
          render(root);
        })
        .catch((e) => {
          resuming = false;
          save({ code: "" }); // that session is gone - start from Home
          go("#/");
          toast(
            e.message || "This session is no longer open.",
            "bad",
            UI_TIMINGS.TOAST_LONG_MS,
          );
        });
      return;
    }
    go("#/");
    return;
  }

  const { engine, meta } = active;
  if (meta.started) {
    go("#/play");
    return;
  }

  const rosterGrid = h("div", { class: "lobby-roster-grid" });
  const countEl = h(
    "span",
    { class: "chip row", style: { gap: "6px", alignItems: "center" } },
    icon("users", 14),
    "1 player",
  );

  const costs = {
    hint: 0.5,
    fifty: 1,
    extraTime: 0,
    skip: 0,
    ...(meta.costs || {}),
  };
  const costNote = (n) =>
    Number(n) > 0 ? ` (-${fmtMarks(n)} marks)` : " (free)";

  const tips = [
    {
      iconName: "lightbulb",
      title: "Hints available",
      desc: `Use hints${costNote(costs.hint)} anytime when stuck.`,
    },
    {
      iconName: "award",
      title: "Points per question",
      desc: "Easy 1, Medium 1.5, Hard 2 (Boss questions 2 marks).",
    },
    {
      iconName: "refreshCw",
      title: "Revise & Mini",
      desc: "A miss gives you an instant mini retry on the same concept.",
    },
    {
      iconName: "shieldCheck",
      title: "Negative marking",
      desc: meta.negativeMarking
        ? `Negative marking is ON: wrong answers cost ${fmtMarks(meta.negativeAmount ?? 0.25)} marks. Skips & timeouts are safe.`
        : "Negative marking is OFF: incorrect answers simply score 0.",
    },
  ];

  const randomFact =
    PYTHON_LOBBY_FACTS[Math.floor(Math.random() * PYTHON_LOBBY_FACTS.length)];

  mount(
    root,
    h(
      "div",
      { class: "screen lobby-screen" },

      // Header row
      h(
        "div",
        {
          class: "row",
          style: { marginBottom: "16px", justifyContent: "space-between" },
        },
        h(
          "button",
          {
            class: "btn small ghost row",
            style: { gap: "6px", alignItems: "center" },
            onClick: () => leave(),
          },
          icon("arrowLeft", 14),
          "Leave room",
        ),
        h(
          "div",
          { class: "row", style: { gap: "10px", alignItems: "center" } },
          themeSwitch("Light mode"),
        ),
      ),

      // Room Header Card
      h(
        "div",
        { class: "card lobby-header-card" },
        h(
          "div",
          { class: "lobby-header-inner" },
          h(
            "div",
            { class: "lobby-code-block" },
            h(
              "div",
              {
                class: "muted small",
                style: {
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontWeight: "700",
                },
              },
              "Game PIN",
            ),
            h(
              "div",
              { class: "lobby-code-row" },
              h("div", { class: "bigcode mono" }, store.code || "····"),
              h(
                "button",
                {
                  class: "btn ghost small row",
                  style: { gap: "6px", alignItems: "center" },
                  title: "Copy PIN",
                  onClick: async () => {
                    const ok = await copyText(store.code);
                    toast(
                      ok ? "Game PIN copied" : "Copy failed",
                      ok ? "good" : "bad",
                    );
                  },
                },
                icon("copy", 16),
                "Copy",
              ),
            ),
          ),
          h(
            "div",
            { class: "lobby-status-block" },
            h(
              "div",
              {
                class: "lobby-pulsing-badge row",
                style: { gap: "8px", alignItems: "center" },
              },
              h("span", { class: "dot pulse good" }),
              h(
                "span",
                { id: "waiting", style: { fontWeight: "600" } },
                "Waiting for host to start…",
              ),
            ),
            h(
              "div",
              {
                class: "row",
                style: { gap: "8px", flexWrap: "wrap", marginTop: "10px" },
              },
              h(
                "span",
                {
                  class: "chip topic row",
                  style: { gap: "6px", alignItems: "center" },
                },
                icon("user", 13),
                store.nickname,
              ),
              store.team
                ? h(
                    "span",
                    {
                      class: "chip row",
                      style: { gap: "6px", alignItems: "center" },
                    },
                    icon("users", 13),
                    store.team,
                  )
                : null,
              countEl,
            ),
          ),
        ),
      ),

      // 2-Column Main Layout
      h(
        "div",
        { class: "lobby-grid" },

        // Left Column: Player Roster Deck
        h(
          "div",
          { class: "card lobby-roster-card" },
          h(
            "div",
            {
              class: "spread",
              style: { alignItems: "center", marginBottom: "16px" },
            },
            h(
              "div",
              { class: "row", style: { gap: "8px", alignItems: "center" } },
              icon("users", 20),
              h("h2", { style: { margin: 0 } }, "Players in the room"),
            ),
            countEl,
          ),
          rosterGrid,
        ),

        // Right Column: Match Rules & Tips Deck
        h(
          "div",
          { class: "stack", style: { gap: "16px" } },
          h(
            "div",
            { class: "card" },
            h(
              "div",
              {
                class: "row",
                style: {
                  gap: "8px",
                  alignItems: "center",
                  marginBottom: "12px",
                },
              },
              icon("sliders", 18),
              h("h3", { style: { margin: 0 } }, "Match rules & scoring"),
            ),
            h(
              "div",
              { class: "lobby-rules-list" },
              tips.map((t) =>
                h(
                  "div",
                  { class: "lobby-rule-item" },
                  h("div", { class: "lobby-rule-icon" }, icon(t.iconName, 18)),
                  h(
                    "div",
                    null,
                    h("b", null, t.title),
                    h("div", { class: "muted small" }, t.desc),
                  ),
                ),
              ),
            ),
          ),

          h(
            "div",
            { class: "card trivia-card" },
            h(
              "div",
              {
                class: "row",
                style: {
                  gap: "8px",
                  alignItems: "center",
                  marginBottom: "8px",
                },
              },
              icon("sparkles", 18),
              h("h4", { style: { margin: 0 } }, "While you wait…"),
            ),
            h(
              "p",
              { class: "muted small", style: { margin: 0, lineHeight: "1.5" } },
              randomFact,
            ),
          ),
        ),
      ),
    ),
  );

  const renderRoster = (names) => {
    rosterGrid.textContent = "";
    names.forEach((n) =>
      rosterGrid.appendChild(
        h(
          "div",
          { class: `lobby-player-chip ${n === store.nickname ? "is-me" : ""}` },
          icon("user", 16),
          h(
            "span",
            { class: "player-name" },
            n + (n === store.nickname ? " (you)" : ""),
          ),
        ),
      ),
    );
    countEl.textContent = `${names.length} player${names.length > 1 ? "s" : ""}`;
  };

  const names = [store.nickname];
  renderRoster(names);

  unsubs.push(
    engine.on("peer-joined", (p) => {
      if (!names.includes(p.nickname)) names.push(p.nickname);
      renderRoster(names);
    }),
  );

  unsubs.push(
    engine.on("question", () => {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate(FX.HAPTIC_START_PATTERN);
        } catch {
          /* noop */
        }
      }
      toast("The game has started!", "gold");
      go("#/play");
    }),
  );

  unsubs.push(
    engine.on("control", (p) => {
      if (p.action === "pause") toast("Paused by teacher", "gold");
    }),
  );

  unsubs.push(
    engine.on("rejoined", (res) => {
      if (res?.started) {
        meta.started = true;
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(FX.HAPTIC_START_PATTERN);
          } catch {
            /* noop */
          }
        }
        toast("The game has started!", "gold");
        go("#/play");
      }
    }),
  );

  unsubs.push(
    engine.on("session-lost", (msg) => {
      clearActive();
      go("#/join");
      toast(
        msg || "This session is no longer open.",
        "bad",
        UI_TIMINGS.TOAST_LONG_MS,
      );
    }),
  );

  unsubs.push(
    engine.on("end", () => {
      clearActive();
      go("#/results");
    }),
  );
}

function leave() {
  getActive()?.engine.leave?.();
  clearActive();
  go("#/");
}

export function destroy() {
  unsubs.forEach((u) => {
    try {
      u?.();
    } catch {
      /* noop */
    }
  });
  unsubs = [];
}
