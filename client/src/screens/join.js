import { h, mount, toast } from "../ui.js";
import { store } from "../state.js";
import { go } from "../main.js";
import { enterSession } from "../game/enterSession.js";
import { icon } from "../icons.js";

export const title = "Join";

const NICK_SUGGESTIONS = [
  "CodeNinja",
  "BugHunter",
  "LoopLover",
  "PyKid",
  "IndentIvy",
  "SemicolonSam",
  "ListLiz",
  "TupleTom",
  "ByteBoss",
  "SyntaxStar",
  "LogicLeo",
  "AlgoAce",
];

export function render(root, params = {}) {
  let busy = false;

  // "Copy join link" on the teacher side sends /#/join?code=ABCD - prefill it
  const linkCode = String(params.code || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4);

  const codeInput = h("input", {
    type: "text",
    maxlength: "4",
    placeholder: "E.G. K7PD",
    "aria-label": "Game code",
    autocomplete: "off",
    spellcheck: "false",
    style: {
      textTransform: "uppercase",
      letterSpacing: ".35em",
      fontSize: "1.75rem",
      fontWeight: "800",
      textAlign: "center",
      padding: "14px",
    },
    value: linkCode || store.code || "",
    onInput: (e) => {
      e.target.value = e.target.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 4);
    },
  });

  const pickRandomNick = () =>
    NICK_SUGGESTIONS[Math.floor(Math.random() * NICK_SUGGESTIONS.length)];

  const nickInput = h("input", {
    type: "text",
    maxlength: "18",
    placeholder: pickRandomNick(),
    "aria-label": "Nickname",
    autocomplete: "off",
    style: { flex: "1" },
    value: store.nickname || "",
  });

  const shuffleNickBtn = h(
    "button",
    {
      type: "button",
      class: "btn ghost",
      title: "Suggest a random nickname",
      "aria-label": "Suggest random nickname",
      style: {
        padding: "8px 12px",
        display: "inline-flex",
        alignItems: "center",
      },
      onClick: () => {
        nickInput.value = pickRandomNick();
        nickInput.focus();
      },
    },
    icon("shuffle", 16),
  );

  const teamInput = h("input", {
    type: "text",
    maxlength: "18",
    placeholder: "Optional - e.g. Team Py",
    "aria-label": "Team name (optional)",
    autocomplete: "off",
    value: store.team || "",
  });

  const errBox = h("p", {
    class: "muted small",
    style: { minHeight: "1.2em", color: "var(--bad)", margin: "4px 0 0" },
  });

  const joinBtn = h(
    "button",
    {
      class: "btn primary big block row",
      style: { justifyContent: "center", gap: "10px", alignItems: "center" },
      onClick: () => join(),
    },
    icon("gamepad", 20),
    "Join the game",
    icon("arrowRight", 18),
  );

  async function join() {
    if (busy) return;
    const code = codeInput.value.trim().toUpperCase();
    const nickname = nickInput.value.trim() || nickInput.placeholder;
    if (code.length !== 4) {
      errBox.textContent = "Enter the 4-character code from the screen.";
      codeInput.focus();
      return;
    }
    if (!nickname) {
      errBox.textContent = "Pick a nickname so we can cheer for you.";
      nickInput.focus();
      return;
    }

    busy = true;
    joinBtn.disabled = true;
    joinBtn.textContent = "Connecting to room…";
    try {
      const team = teamInput.value.trim();
      const res = await enterSession({ code, nickname, team });
      if (res.started) go("#/play");
      else go("#/lobby");
    } catch (e) {
      errBox.textContent =
        e.message || "Could not join. Check the code and try again.";
      joinBtn.disabled = false;
      joinBtn.textContent = "Join the game";
      busy = false;
    }
  }

  const onKey = (e) => {
    if (e.key === "Enter") join();
  };
  codeInput.addEventListener("keydown", onKey);
  nickInput.addEventListener("keydown", onKey);

  mount(
    root,
    h(
      "div",
      { class: "screen join-screen" },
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
            onClick: () => go("#/"),
          },
          icon("arrowLeft", 14),
          "Home",
        ),
        h(
          "span",
          {
            class: "chip topic row",
            style: { gap: "6px", alignItems: "center" },
          },
          icon("gamepad", 14),
          "Live Session",
        ),
      ),

      h(
        "div",
        { class: "join-grid" },
        // Left Column: Entry Form Card
        h(
          "div",
          { class: "card join-card" },
          h(
            "div",
            {
              class: "row",
              style: { gap: "10px", alignItems: "center", marginBottom: "8px" },
            },
            icon("gamepad", 26),
            h(
              "h1",
              { style: { margin: 0, fontSize: "1.75rem" } },
              "Join the match",
            ),
          ),
          h(
            "p",
            { class: "muted", style: { margin: "0 0 20px" } },
            "Enter the 4-letter game PIN from the projector or teacher's screen.",
          ),

          h("div", { class: "field" }, h("label", null, "Game PIN"), codeInput),

          h(
            "div",
            { class: "field" },
            h("label", null, "Nickname"),
            h(
              "div",
              { class: "row", style: { gap: "8px", width: "100%" } },
              nickInput,
              shuffleNickBtn,
            ),
            h(
              "span",
              { class: "hint" },
              "Keep it friendly. This name appears on the live scoreboard.",
            ),
          ),

          h(
            "div",
            { class: "field" },
            h("label", null, "Team Name (optional)"),
            teamInput,
            h(
              "span",
              { class: "hint" },
              "Leave blank to play solo, or share a team tag to pool marks together.",
            ),
          ),

          errBox,
          h("div", { style: { marginTop: "14px" } }, joinBtn),

          h("div", { class: "divider", style: { margin: "20px 0 16px" } }, ""),
          h(
            "p",
            { class: "muted small", style: { margin: 0 } },
            "No sign-up or email required. Ranks update in real time with zero negative marks on timeouts.",
          ),
        ),

        // Right Column: Match Overview & Rules Deck
        h(
          "div",
          { class: "stack", style: { gap: "18px" } },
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
                  marginBottom: "14px",
                },
              },
              icon("trophy", 20),
              h("h2", { style: { margin: 0 } }, "How live matches work"),
            ),
            h(
              "div",
              { class: "join-feature-list" },
              h(
                "div",
                { class: "join-feature-item" },
                h("div", { class: "join-feature-icon" }, icon("flame", 20)),
                h(
                  "div",
                  null,
                  h("b", null, "Streaks & Multipliers"),
                  h(
                    "div",
                    { class: "muted small" },
                    "String correct answers together to earn bonus speed marks and unlock badges.",
                  ),
                ),
              ),
              h(
                "div",
                { class: "join-feature-item" },
                h("div", { class: "join-feature-icon" }, icon("users", 20)),
                h(
                  "div",
                  null,
                  h("b", null, "Play Solo or in Teams"),
                  h(
                    "div",
                    { class: "muted small" },
                    "Compete as a squad with teammates or chase the individual top podium spot.",
                  ),
                ),
              ),
              h(
                "div",
                { class: "join-feature-item" },
                h("div", { class: "join-feature-icon" }, icon("refreshCw", 20)),
                h(
                  "div",
                  null,
                  h("b", null, "Instant Revise & Mini Retries"),
                  h(
                    "div",
                    { class: "muted small" },
                    "Miss a question? You'll get an immediate clear explanation and a quick retry mini.",
                  ),
                ),
              ),
              h(
                "div",
                { class: "join-feature-item" },
                h(
                  "div",
                  { class: "join-feature-icon" },
                  icon("shieldCheck", 20),
                ),
                h(
                  "div",
                  null,
                  h("b", null, "Fair Play"),
                  h(
                    "div",
                    { class: "muted small" },
                    "Skips and timeouts never carry negative marking penalties.",
                  ),
                ),
              ),
            ),
          ),

          h(
            "div",
            { class: "card practice-promo-card" },
            h(
              "div",
              {
                class: "spread",
                style: { alignItems: "center", flexWrap: "wrap", gap: "12px" },
              },
              h(
                "div",
                null,
                h(
                  "div",
                  { class: "row", style: { gap: "8px", alignItems: "center" } },
                  icon("compass", 18),
                  h("h3", { style: { margin: 0 } }, "No game code right now?"),
                ),
                h(
                  "p",
                  { class: "muted small", style: { margin: "4px 0 0" } },
                  "Hop into self-paced practice across any of the 7 syllabus units.",
                ),
              ),
              h(
                "button",
                {
                  class: "btn ghost row",
                  style: { gap: "6px", alignItems: "center" },
                  onClick: () => go("#/practice"),
                },
                "Open Practice",
                icon("arrowRight", 14),
              ),
            ),
          ),
        ),
      ),
    ),
  );

  setTimeout(() => codeInput.focus(), 60);
}
