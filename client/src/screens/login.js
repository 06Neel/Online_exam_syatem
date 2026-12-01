// Sign-in screen - reached at #/teacher/login
import { h, mount, toast, themeSwitch } from "../ui.js";
import { store } from "../state.js";
import { go } from "../main.js";
import {
  signIn,
  changeMyPassword,
  signOut,
  needsPasswordChange,
} from "../auth.js";
import { icon } from "../icons.js";

export const title = "Sign in";

export function render(root) {
  let mode = needsPasswordChange() ? "change" : "signin";
  const box = h("div", { class: "card login-form-card" });

  const errorLine = h("p", {
    role: "alert",
    style: {
      color: "var(--bad)",
      minHeight: "1.2em",
      margin: "0 0 10px",
      fontWeight: 600,
    },
  });

  function showError(msg) {
    errorLine.textContent = msg || "";
  }

  function draw() {
    box.textContent = "";
    errorLine.textContent = "";
    box.append(mode === "change" ? changeForm() : signInForm());
    setTimeout(() => box.querySelector("input")?.focus(), 30);
  }

  function signInForm() {
    const idInput = h("input", {
      id: "login-id",
      type: "text",
      autocomplete: "username",
      required: true,
      placeholder: "e.g. ms-patel",
    });
    const pwInput = h("input", {
      id: "login-pw",
      type: "password",
      autocomplete: "current-password",
      required: true,
    });
    const submit = h(
      "button",
      {
        class: "btn primary block row",
        style: { gap: "8px", justifyContent: "center", alignItems: "center" },
        type: "submit",
      },
      icon("lock", 16),
      "Sign in to Educator Portal",
    );

    const form = h(
      "form",
      {
        onSubmit: async (e) => {
          e.preventDefault();
          showError("");
          submit.disabled = true;
          submit.textContent = "Signing in…";
          try {
            const res = await signIn(idInput.value.trim(), pwInput.value);
            if (res.mustChangePassword) {
              mode = "change";
              draw();
              return;
            }
            afterSignIn(res);
          } catch (err) {
            showError(
              err.message || "Sign-in failed. Please check your credentials.",
            );
            submit.disabled = false;
            submit.textContent = "Sign in to Educator Portal";
            pwInput.select();
          }
        },
      },
      h(
        "div",
        { class: "field" },
        h("label", { for: "login-id" }, "Teacher ID"),
        idInput,
        h(
          "span",
          { class: "hint" },
          "The teacher account ID issued by your school or admin.",
        ),
      ),
      h(
        "div",
        { class: "field" },
        h("label", { for: "login-pw" }, "Password"),
        pwInput,
      ),
      submit,
    );

    return h(
      "div",
      null,
      h(
        "div",
        {
          class: "row",
          style: { gap: "10px", alignItems: "center", marginBottom: "8px" },
        },
        icon("graduationCap", 24),
        h(
          "h1",
          { style: { margin: 0, fontSize: "1.6rem" } },
          "Educator Portal",
        ),
      ),
      h(
        "p",
        { class: "muted", style: { margin: "0 0 16px" } },
        "Sign in to configure quizzes, launch live sessions, and view class mastery analytics.",
      ),
      errorLine,
      form,
    );
  }

  function changeForm() {
    const next = h("input", {
      id: "pw-next",
      type: "password",
      autocomplete: "new-password",
      required: true,
    });
    const again = h("input", {
      id: "pw-again",
      type: "password",
      autocomplete: "new-password",
      required: true,
    });
    const submit = h(
      "button",
      { class: "btn primary block", type: "submit" },
      "Save password and continue",
    );

    const form = h(
      "form",
      {
        onSubmit: async (e) => {
          e.preventDefault();
          showError("");
          if (next.value.length < 8) {
            showError("Choose a password with at least 8 characters.");
            next.focus();
            return;
          }
          if (next.value !== again.value) {
            showError("Both passwords need to match.");
            again.focus();
            return;
          }
          submit.disabled = true;
          submit.textContent = "Saving…";
          try {
            const res = await changeMyPassword("", next.value);
            void res;
            toast("Password saved - you are all set.", "", 2400);
            afterSignIn({ role: store.auth?.role || "teacher" });
          } catch (err) {
            showError(err.message || "Could not save the password.");
            submit.disabled = false;
            submit.textContent = "Save password and continue";
          }
        },
      },
      h(
        "div",
        { class: "field" },
        h("label", { for: "pw-next" }, "New password"),
        next,
        h(
          "span",
          { class: "hint" },
          "At least 8 characters. You will use this from now on.",
        ),
      ),
      h(
        "div",
        { class: "field" },
        h("label", { for: "pw-again" }, "Type it again"),
        again,
      ),
      submit,
    );

    return h(
      "div",
      null,
      h("h1", null, "Choose your password"),
      h(
        "p",
        { class: "muted" },
        `Welcome${store.auth?.name ? `, ${store.auth.name}` : ""}. Pick your permanent password to continue.`,
      ),
      errorLine,
      form,
      h(
        "div",
        { style: { marginTop: "14px" } },
        h(
          "button",
          {
            class: "btn ghost block",
            type: "button",
            onClick: async () => {
              await signOut({ quiet: true });
              mode = "signin";
              draw();
            },
          },
          "Use a different account",
        ),
      ),
    );
  }

  function afterSignIn(res) {
    if (res?.role === "admin") go("#/admin");
    else go("#/teacher");
  }

  draw();

  mount(
    root,
    h(
      "div",
      { class: "screen login-screen" },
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
        themeSwitch("Light mode"),
      ),

      h(
        "div",
        { class: "login-grid" },
        // Left column: Sign in form
        box,

        // Right column: Educator features overview
        h(
          "div",
          { class: "card login-info-card" },
          h(
            "div",
            {
              class: "row",
              style: { gap: "8px", alignItems: "center", marginBottom: "14px" },
            },
            icon("graduationCap", 20),
            h("h2", { style: { margin: 0 } }, "Educator toolkit"),
          ),
          h(
            "div",
            { class: "login-feature-list" },
            h(
              "div",
              { class: "login-feature-item" },
              h("div", { class: "login-feature-icon" }, icon("gamepad", 18)),
              h(
                "div",
                null,
                h("b", null, "Classroom Live Matches"),
                h(
                  "div",
                  { class: "muted small" },
                  "Run live game PINs with projector mode, automatic pacing, and audio fanfare.",
                ),
              ),
            ),
            h(
              "div",
              { class: "login-feature-item" },
              h("div", { class: "login-feature-icon" }, icon("code", 18)),
              h(
                "div",
                null,
                h("b", null, "Custom Question Sets"),
                h(
                  "div",
                  { class: "muted small" },
                  "Upload custom Python questions or adapt syllabus units 1-7 with custom mark weights.",
                ),
              ),
            ),
            h(
              "div",
              { class: "login-feature-item" },
              h("div", { class: "login-feature-icon" }, icon("chart", 18)),
              h(
                "div",
                null,
                h("b", null, "Live Real-Time Telemetry"),
                h(
                  "div",
                  { class: "muted small" },
                  "See which questions the room is acing and where students encounter misconceptions.",
                ),
              ),
            ),
            h(
              "div",
              { class: "login-feature-item" },
              h("div", { class: "login-feature-icon" }, icon("download", 18)),
              h(
                "div",
                null,
                h("b", null, "One-Click CSV Export"),
                h(
                  "div",
                  { class: "muted small" },
                  "Download complete student reports with scores, streaks, accuracy, and weak units.",
                ),
              ),
            ),
          ),
          h("div", { class: "divider", style: { margin: "18px 0 14px" } }, ""),
          h(
            "p",
            { class: "muted small", style: { margin: 0 } },
            "Are you a student? You do not need an account. Join a game using the 4-letter PIN on the homepage.",
          ),
        ),
      ),
    ),
  );
}
