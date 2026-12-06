import { h, mount, confetti, esc, pct } from "../ui.js";
import { badgeById } from "../../../shared/badges.js";
import {
  rankTeams,
  fmtMarks,
  comparePlayers,
} from "../../../shared/scoring.js";
import { BAND_INFO } from "../../../shared/quiz.js";
import { SYLLABUS_NAMES } from "../../../shared/units.js";
import { FX } from "../constants.js";
import { store, save } from "../state.js";
import { go } from "../main.js";
import { icon } from "../icons.js";

export const title = "Results";

// a live quiz built from an uploaded set ships its own unit names
const namesFor = (report) => report?.config?.unitNames || SYLLABUS_NAMES;

// standalone practice only knows the built-in topics 1-7
const syllabusUnits = (ids) => {
  const keep = (Array.isArray(ids) ? ids : [])
    .map(Number)
    .filter((u) => u >= 1 && u <= 7);
  return [...new Set(keep)];
};

export function render(root) {
  const report = store.lastReport;
  if (!report) {
    mount(
      root,
      h(
        "div",
        { class: "screen results-screen center" },
        h(
          "div",
          {
            class: "card",
            style: {
              maxWidth: "600px",
              margin: "40px auto",
              padding: "40px 24px",
            },
          },
          icon("compass", 40),
          h("h1", { style: { marginTop: "14px" } }, "No results yet"),
          h(
            "p",
            { class: "muted" },
            "Play a round first and your full mastery map and badges will appear here.",
          ),
          h(
            "button",
            {
              class: "btn primary big row",
              style: {
                gap: "8px",
                alignItems: "center",
                margin: "14px auto 0",
              },
              onClick: () => go("#/"),
            },
            icon("arrowLeft", 16),
            "Back to Home",
          ),
        ),
      ),
    );
    return;
  }

  const me =
    report.players.find((p) => p.id === report.meId) || report.players[0];
  const isTeam = !!report.code;
  const unitStats = me.unitStats || report.unitStats || {};
  const names = namesFor(report);
  const accuracy = me.accuracy ?? report.totals?.accuracy ?? 0;
  const strong = Object.values(unitStats).filter(
    (s) => s.band === "strong",
  ).length;
  const ranked = report.players.slice().sort(comparePlayers);
  const myRank = ranked.findIndex((p) => p.id === me.id) + 1;

  if (accuracy >= 0.75) confetti(FX.CONFETTI_CELEBRATE_COUNT);

  const unitTiles = Object.keys(names).map((u) => {
    const s = unitStats[u];
    const info = BAND_INFO[s?.band || "practice"] || BAND_INFO.practice;
    return h(
      "div",
      { class: `tile ${s ? s.band : "practice"}` },
      h("div", { class: "name" }, names[u]),
      h("div", { class: "pct" }, s ? `${Math.round(s.accuracy * 100)}%` : "—"),
      h(
        "div",
        { class: "band row", style: { gap: "6px", alignItems: "center" } },
        icon(info.icon || "shieldCheck", 14),
        info.label,
      ),
      h(
        "div",
        { class: "muted small" },
        s
          ? `${s.correct}/${s.total} right${s.time ? ` · ${Math.round(s.time / 1000)}s` : ""}`
          : "not played",
      ),
      h("div", { class: "muted small" }, info.note),
    );
  });

  const badges = (me.badges || []).map((id) => badgeById(id));

  const journey = (report.questions || []).slice(-18).map((q) =>
    h(
      "span",
      {
        class: `chip row ${q.correct ? "good" : "bad"}`,
        style: { gap: "5px", alignItems: "center" },
        title: q.id,
      },
      icon(q.correct ? "check" : "x", 12),
      q.refresher ? icon("refreshCw", 10) : null,
      q.id.replace(/^u(\d)-q(\d+)$/, (_, u, n) => `L${u}.${n}`),
    ),
  );

  const weak = (report.weakUnits || []).filter(Boolean);
  const marksMode = Number.isFinite(report.maxMarks);
  const scoreLabel = marksMode ? "Marks" : "Score";
  const fmtScore = (n) => (marksMode ? fmtMarks(n) : String(n ?? 0));
  const teams = report.config?.teamMode ? rankTeams(report.players) : [];
  const myTeam = me.team ? teams.find((t) => t.name === me.team) : null;

  const practiceWeak = () => {
    const units = weak.length
      ? weak
      : Object.entries(unitStats)
          .filter(([, s]) => s.band !== "strong")
          .map(([u]) => Number(u));
    const known = syllabusUnits(units);
    save({
      practiceConfig: {
        ...(store.practiceConfig || {}),
        units: known.length ? known : [1, 2, 3],
        count: 10,
        difficulty: "mixed",
      },
    });
    go("#/practice");
  };

  mount(
    root,
    h(
      "div",
      { class: "screen results-screen" },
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
          icon(report.code ? "gamepad" : "compass", 14),
          report.code ? `Live · Session ${report.code}` : "Practice run",
        ),
      ),

      // Hero celebration card
      h(
        "div",
        { class: "card results-hero-card" },
        h(
          "div",
          {
            class: "spread",
            style: { flexWrap: "wrap", gap: "20px", alignItems: "center" },
          },
          h(
            "div",
            { style: { flex: "1", minWidth: "240px" } },
            h(
              "div",
              {
                class: "row",
                style: {
                  gap: "10px",
                  alignItems: "center",
                  marginBottom: "6px",
                },
              },
              icon(isTeam ? (myRank === 1 ? "crown" : "trophy") : "award", 32),
              h(
                "h1",
                {
                  style: { margin: 0, fontSize: "clamp(1.5rem, 3vw, 2.2rem)" },
                },
                isTeam
                  ? myRank === 1
                    ? "You topped the board!"
                    : `You finished #${myRank}`
                  : "Practice complete!",
              ),
            ),
            h(
              "p",
              { class: "muted", style: { margin: "4px 0 0" } },
              `${me.nickname}${me.team ? ` · ${me.team}${myTeam ? ` (team #${myTeam.rank})` : ""}` : ""} · ${report.players.length > 1 ? `ranked ${myRank} of ${report.players.length} players` : "private solo run"}`,
            ),
          ),
          h(
            "div",
            {
              class: "row results-stat-bar",
              style: { gap: "12px", flexWrap: "wrap" },
            },
            h(
              "div",
              { class: "stat brand" },
              h("div", { class: "k" }, scoreLabel),
              h("div", { class: "v" }, fmtScore(me.score)),
              marksMode
                ? h(
                    "div",
                    { class: "muted small" },
                    `of ${fmtMarks(report.maxMarks)}`,
                  )
                : null,
            ),
            h(
              "div",
              {
                class: `stat ${accuracy >= 0.7 ? "good" : accuracy < 0.5 ? "bad" : ""}`,
              },
              h("div", { class: "k" }, "Accuracy"),
              h("div", { class: "v" }, `${Math.round(accuracy * 100)}%`),
            ),
            h(
              "div",
              { class: "stat" },
              h("div", { class: "k" }, "Best streak"),
              h(
                "div",
                { class: "v row", style: { gap: "4px", alignItems: "center" } },
                icon("flame", 16),
                `${me.bestStreak || 0}`,
              ),
            ),
          ),
        ),
      ),

      // Team standings (if team game)
      teams.length
        ? h(
            "div",
            { class: "card", style: { marginTop: "16px" } },
            h(
              "div",
              { class: "spread" },
              h(
                "div",
                { class: "row", style: { gap: "8px", alignItems: "center" } },
                icon("users", 20),
                h("h2", { style: { margin: 0 } }, "Team standings"),
              ),
              h(
                "span",
                { class: "chip" },
                `${teams.length} team${teams.length === 1 ? "" : "s"}`,
              ),
            ),
            h(
              "div",
              { class: "roster", style: { marginTop: "12px" } },
              teams.map((t) =>
                h(
                  "div",
                  { class: "p" },
                  h(
                    "span",
                    { class: `chip ${t.rank === 1 ? "good" : ""}` },
                    `#${t.rank}`,
                  ),
                  h(
                    "span",
                    { style: { flex: 1, minWidth: 0 } },
                    h(
                      "b",
                      null,
                      t.name,
                      t.name === me.team
                        ? h(
                            "span",
                            {
                              class: "chip topic",
                              style: { marginLeft: "6px" },
                            },
                            "your team",
                          )
                        : null,
                    ),
                    h(
                      "div",
                      { class: "meta" },
                      `${(t.members || []).join(", ")} · avg ${fmtScore(t.avg)} · ${pct(t.accuracy)} right`,
                    ),
                  ),
                  h("span", { class: "score" }, fmtScore(t.score)),
                ),
              ),
            ),
          )
        : null,

      // Strength Map Card
      h(
        "div",
        { class: "card", style: { marginTop: "16px" } },
        h(
          "div",
          { class: "spread", style: { alignItems: "center" } },
          h(
            "div",
            { class: "row", style: { gap: "8px", alignItems: "center" } },
            icon("chart", 20),
            h("h2", { style: { margin: 0 } }, "Your strength map"),
          ),
          h("span", { class: "chip good" }, `${strong} strong`),
        ),
        h(
          "p",
          { class: "muted small", style: { margin: "4px 0 14px" } },
          "Performance breakdown across curriculum units and difficulty levels.",
        ),
        h("div", { class: "strength" }, unitTiles),
      ),

      // 2-Column Grid for Badges and Next Steps
      h(
        "div",
        { class: "grid cols-2", style: { marginTop: "16px", gap: "16px" } },
        h(
          "div",
          { class: "card" },
          h(
            "div",
            {
              class: "row",
              style: { gap: "8px", alignItems: "center", marginBottom: "12px" },
            },
            icon("award", 20),
            h("h2", { style: { margin: 0 } }, "Badges earned"),
          ),
          badges.length
            ? h(
                "div",
                { class: "badges" },
                badges.map((b) =>
                  h(
                    "div",
                    { class: "badge pop" },
                    h("span", { class: "ico" }, icon(b.icon || "award", 22)),
                    h("span", null, b.name, h("small", null, b.desc)),
                  ),
                ),
              )
            : h(
                "p",
                { class: "muted" },
                "No badges unlocked this round - replay to chase streaks and speed milestones.",
              ),
        ),

        h(
          "div",
          { class: "card" },
          h(
            "div",
            {
              class: "row",
              style: { gap: "8px", alignItems: "center", marginBottom: "12px" },
            },
            icon("target", 20),
            h("h2", { style: { margin: 0 } }, "Next steps"),
          ),
          weak.length
            ? h(
                "div",
                null,
                h(
                  "p",
                  { class: "muted small", style: { margin: "0 0 10px" } },
                  "These topics could use a quick refresher:",
                ),
                h(
                  "div",
                  { class: "tag-list", style: { marginBottom: "14px" } },
                  weak.map((u) =>
                    h("span", { class: "chip bad" }, names[u] || `Unit ${u}`),
                  ),
                ),
                h(
                  "button",
                  {
                    class: "btn primary block row",
                    style: {
                      gap: "8px",
                      justifyContent: "center",
                      alignItems: "center",
                    },
                    onClick: practiceWeak,
                  },
                  icon("compass", 16),
                  "Fix my weak spots →",
                ),
              )
            : h(
                "div",
                null,
                h(
                  "p",
                  { class: "muted" },
                  "Clean run! Every tested area was on target. Try a harder difficulty or custom set.",
                ),
                h(
                  "button",
                  {
                    class: "btn ghost block row",
                    style: {
                      gap: "8px",
                      justifyContent: "center",
                      alignItems: "center",
                      marginTop: "12px",
                    },
                    onClick: () => go("#/practice"),
                  },
                  icon("repeat", 16),
                  "Practice Another Mix",
                ),
              ),
        ),
      ),

      // Recent Questions Card
      h(
        "div",
        { class: "card", style: { marginTop: "16px" } },
        h(
          "div",
          {
            class: "row",
            style: { gap: "8px", alignItems: "center", marginBottom: "10px" },
          },
          icon("fileText", 18),
          h("h2", { style: { margin: 0 } }, "Recent question track"),
        ),
        h(
          "div",
          { class: "tag-list", style: { gap: "8px" } },
          journey.length
            ? journey
            : h("span", { class: "muted small" }, "No questions to display."),
        ),
      ),

      // Bottom Action Bar
      h(
        "div",
        {
          class: "row",
          style: {
            marginTop: "24px",
            justifyContent: "center",
            gap: "12px",
            flexWrap: "wrap",
          },
        },
        h(
          "button",
          {
            class: "btn primary big row",
            style: { gap: "8px", alignItems: "center" },
            onClick: () => {
              const played = Object.keys(unitStats)
                .map(Number)
                .filter((u) => unitStats[u].band !== "strong");
              const known = syllabusUnits(played);
              save({
                practiceConfig: {
                  ...store.practiceConfig,
                  units: known.length
                    ? known
                    : store.practiceConfig?.units || [1, 2, 3, 4, 5, 6, 7],
                },
              });
              go("#/practice");
            },
          },
          icon("repeat", 18),
          "Play again",
        ),
        h(
          "button",
          {
            class: "btn big row",
            style: { gap: "8px", alignItems: "center" },
            onClick: () => go("#/"),
          },
          icon("arrowLeft", 16),
          "Home",
        ),

        report.code
          ? h(
              "button",
              {
                class: "btn ghost row",
                style: { gap: "8px", alignItems: "center" },
                onClick: () => downloadReport(report),
              },
              icon("download", 16),
              "Download CSV summary",
            )
          : null,
      ),
    ),
  );
}

function downloadReport(report) {
  const marksMode = Number.isFinite(report.maxMarks);
  const rows = [
    marksMode
      ? [
          "Student",
          "Team",
          "Marks",
          "Correct",
          "Wrong",
          "Accuracy",
          "Time (s)",
          "Best streak",
          "Weak units",
        ]
      : [
          "Student",
          "Team",
          "Score",
          "Correct",
          "Wrong",
          "Accuracy",
          "Time (s)",
          "Best streak",
          "Weak units",
        ],
  ];
  for (const p of report.players) {
    rows.push([
      p.nickname,
      p.team || "Solo",
      marksMode ? fmtMarks(p.score) : p.score,
      p.correct,
      p.wrong,
      `${Math.round((p.accuracy || 0) * 100)}%`,
      Math.round((p.totalTimeMs || 0) / 1000),
      p.bestStreak || 0,
      (p.weakUnits || []).join(" "),
    ]);
  }
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = h("a", {
    href: URL.createObjectURL(blob),
    download: `python-adventure-${report.code}.csv`,
  });
  document.body.appendChild(a);
  a.click();
  a.remove();
}
