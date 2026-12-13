# Runr Design System

Companion to the Runr PRD v2 and Runr Screen Specification. Mobile-first, light theme only for v1.

**Rule for everyone building UI (including AI coding tools):** use the tokens in this file. Never hard-code a hex value, font size, spacing or radius in a screen. If a token is missing, add it here first.

---

## 1. Design intent

Runr moves other people's money, in person, between strangers. The design has to feel calm about money and quick about everything else.

- **Green is the brand.** Buttons, links, active nav, and the moment money is released.
- **Money states are visible.** Blue means "held safely", green means "released", red means "needs attention". Every errand shows which one it is.
- **One signature element.** The progress stepper on Errand detail (S06). Spend the polish there. Everything else stays plain.
- **Built for sunlight and cheap phones.** High contrast, 48px tap targets, no heavy effects.

Change from the earlier direction: green is now the main colour, so it is no longer reserved for "released" only. To keep the money states readable, status is never shown by colour alone (always a label and an icon), and the "released" state uses the filled-green treatment in 5.4.

---

## 2. Colour tokens

### 2.1 Palette (Electric Emerald & Cobalt)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F3FBF6` | App background (crisp light mint-white) |
| `--surface` | `#FFFFFF` | Cards, sheets, inputs |
| `--surface-sunken` | `#E1F2E8` | Skeletons, disabled fills, chips at rest |
| `--border` | `#C6E2D2` | Card and input outlines, dividers |
| `--text` | `#0B1611` | Primary text |
| `--text-muted` | `#475951` | Secondary text, hints |
| `--primary` | `#00C853` | Primary buttons, active highlights, released state |
| `--primary-pressed` | `#00A344` | Pressed and hover state of primary |
| `--primary-tint` | `#D7FBE6` | Light fill behind primary-coloured content |
| `--primary-link` | `#007A33` | Text links, active nav labels, text on `--primary-tint` |
| `--on-primary` | `#042312` | High-contrast deep forest ink on `--primary` |
| `--held` | `#1D4ED8` | Money held in escrow, payout pending |
| `--held-tint` | `#DBEAFE` | Background for held states |
| `--problem` | `#E11D48` | Errors, disputes, failed payout, destructive actions |
| `--problem-tint` | `#FFE4E6` | Background for problem states |

That is the whole palette. Do not add a new colour for a single screen.

### 2.2 Contrast (checked against the values above)

- `--on-primary` (`#042312`) on `--primary` (`#00C853`): 9.2:1 (WCAG AAA). Never use white text on `#00C853`.
- `--text` on `--bg`: above 16:1 (WCAG AAA).
- `--text-muted` on `--bg`: above 6.8:1 (WCAG AA/AAA).
- `--primary-link` (`#007A33`) on white and `--primary-tint`: passes WCAG AA for body and small text.
- `--held` (`#1D4ED8`) on white and `--held-tint`: above 5.5:1 (WCAG AA).
- `--problem` (`#E11D48`) on white and `--problem-tint`: passes WCAG AA.
- Verify the final values on a device in sunlight before the demo.

### 2.3 CSS variables

```css
:root {
  --bg: #F3FBF6;
  --surface: #FFFFFF;
  --surface-sunken: #E1F2E8;
  --border: #C6E2D2;

  --text: #0B1611;
  --text-muted: #475951;

  --primary: #00C853;
  --primary-pressed: #00A344;
  --primary-tint: #D7FBE6;
  --primary-link: #007A33;
  --on-primary: #042312;
  --on-primary-surface: #0D3520;
  --on-primary-border: #1F5135;
  --on-primary-track: rgba(255, 255, 255, 0.22);

  --held: #1D4ED8;
  --held-tint: #DBEAFE;

  --problem: #E11D48;
  --problem-tint: #FFE4E6;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-pill: 999px;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;

  --tap-min: 48px;
  --tap-next: 56px;
  --nav-height: 64px;
  --container-max: 480px;

  --shadow-chrome: 0 -2px 12px rgba(20, 22, 26, 0.08);
  --backdrop: rgba(11, 22, 17, 0.45);
  --scrim-top: rgba(11, 22, 17, 0.55);

  --text-display: 2rem;     --leading-display: 2.375rem;
  --text-amount: 2rem;      --leading-amount: 2.5rem;
  --text-title: 1.5rem;     --leading-title: 2rem;
  --text-heading: 1.125rem; --leading-heading: 1.5rem;
  --text-body: 1rem;        --leading-body: 1.5rem;
  --text-small: 0.875rem;   --leading-small: 1.25rem;
  --text-caption: 0.75rem;  --leading-caption: 1rem;

  --font: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-body: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-numbers: "Manrope", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-bricolage: "Bricolage Grotesque", system-ui, sans-serif;
  --font-satoshi: "Satoshi", system-ui, sans-serif;
  --font-inter: "Inter", system-ui, sans-serif;
  --font-manrope: "Manrope", system-ui, sans-serif;
  --font-poppins: "Poppins", system-ui, sans-serif;
  --font-montserrat: "Montserrat", system-ui, sans-serif;
  --font-geist: "Geist", system-ui, sans-serif;
  --font-dm-sans: "DM Sans", system-ui, sans-serif;
  --font-dm-mono: "DM Mono", ui-monospace, Consolas, monospace;
}
```

### 2.4 Tailwind mapping (if the frontend uses Tailwind)

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      bg: "#F3FBF6",
      surface: "#FFFFFF",
      sunken: "#E1F2E8",
      line: "#C6E2D2",
      ink: "#0B1611",
      muted: "#475951",
      primary: { DEFAULT: "#00C853", pressed: "#00A344", tint: "#D7FBE6", link: "#007A33" },
      "on-primary": { DEFAULT: "#042312", surface: "#0D3520", border: "#1F5135" },
      held: { DEFAULT: "#1D4ED8", tint: "#DBEAFE" },
      problem: { DEFAULT: "#E11D48", tint: "#FFE4E6" },
    },
    borderRadius: { sm: "8px", md: "12px", lg: "20px", pill: "999px" },
    boxShadow: { chrome: "0 -2px 12px rgba(20,22,26,0.08)" },
    maxWidth: { app: "480px" },
    height: { nav: "64px", tap: "48px", next: "56px" },
    fontFamily: {
      sans: ["Inter", "system-ui", "sans-serif"],
      body: ["Inter", "system-ui", "sans-serif"],
      numbers: ["Manrope", "system-ui", "sans-serif"],
      jakarta: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      manrope: ["Manrope", "system-ui", "sans-serif"],
      bricolage: ["Bricolage Grotesque", "system-ui", "sans-serif"],
      satoshi: ["Satoshi", "system-ui", "sans-serif"],
      inter: ["Inter", "system-ui", "sans-serif"],
      poppins: ["Poppins", "system-ui", "sans-serif"],
      montserrat: ["Montserrat", "system-ui", "sans-serif"],
      geist: ["Geist", "system-ui", "sans-serif"],
      "dm-sans": ["DM Sans", "system-ui", "sans-serif"],
      "dm-mono": ["DM Mono", "ui-monospace", "Consolas", "monospace"],
    },
  },
}
```

---

## 3. Typography

- **Body text:** `Inter` (`--font-body` / `font-body`).
- **Numbers & amounts:** `Manrope` (`--font-numbers` / `font-numbers`) with `font-variant-numeric: tabular-nums` so naira amounts and counters line up in lists.
- **Additional font tokens available:** `Plus Jakarta Sans` (`--font` / `font-jakarta`), `Bricolage Grotesque` (`--font-bricolage` / `font-bricolage`), `Satoshi` (`--font-satoshi` / `font-satoshi`), `Poppins` (`--font-poppins` / `font-poppins`), `Montserrat` (`--font-montserrat` / `font-montserrat`), `Geist` (`--font-geist` / `font-geist`), `DM Sans` (`--font-dm-sans` / `font-dm-sans`), and `DM Mono` (`--font-dm-mono` / `font-dm-mono`).
- **Weights:** 500 (regular text) and 700 (headings, amounts, buttons).
- **Fallback:** the system font stack in `--font-body`.
- **Before you commit:** type `₦2,000` in the font and check the naira sign renders in the font itself and not a fallback glyph. If it falls back, swap to DM Sans or Figtree and re-check.
- **Demo-day tip:** self-host the font files (or bundle them) instead of loading from Google Fonts. Venue wifi is unreliable.

### 3.1 Scale (mobile)

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| `text-amount` | 32 / 40 | 700 | The price on Errand detail and Post errand |
| `text-title` | 24 / 32 | 700 | Screen titles |
| `text-heading` | 18 / 24 | 700 | Section headings, card titles |
| `text-body` | 16 / 24 | 500 | Default text, input text |
| `text-small` | 14 / 20 | 500 | Meta lines, hints, helper text |
| `text-caption` | 12 / 16 | 500 | Timestamps, legal text. Never go smaller. |

Rules:

- All text in sentence case. No all-caps labels.
- Inputs use 16px minimum, which also stops iOS from zooming on focus.
- Every naira amount uses `font-variant-numeric: tabular-nums` so digits line up in lists.
- Keep lines under 70 characters. Errand descriptions get a `max-width` on larger screens.

---

## 4. Layout, spacing and shape

- **Grid:** single column on mobile, 16px side padding. On screens wider than 640px, centre the app in a 480px column so the demo looks right on a laptop.
- **Spacing:** use the 4px scale (`--space-*`). Space between sections is 24px, inside cards 16px.
- **Alignment:** left-aligned text everywhere. Centre only the empty-state and payment-return screens.
- **Radius:** 8px for inputs and chips, 12px for cards, 20px for bottom sheets, full pill for status pills.
- **Cards use a 1px `--border` outline, no shadow.** The only shadows are on the bottom navigation bar and bottom sheets: `0 -2px 12px rgba(20,22,26,0.08)`.
- **Tap targets:** at least 48px high for buttons, inputs, nav items and list rows.
- **Bottom nav:** fixed, 64px high, 4 items (Home, Browse, My errands, Profile). Icon plus text label on each. Active item uses `--primary`, inactive uses `--text-muted`. Add bottom safe-area padding.

---

## 5. Components

### 5.1 Buttons

| Variant | Look | Use |
|---|---|---|
| Primary | `--primary` fill, `--on-primary` text, bold, 48px high, full width on mobile | One per screen: Create account, Request an errand, Accept errand, Confirm and release |
| Secondary | White fill, 1.5px `--primary` outline, `--primary` text | Alternative actions: Browse errands, Mark as done |
| Destructive | White fill, 1.5px `--problem` outline, `--problem` text | Cancel errand, Report a problem |
| Text | No fill, `--primary` text, underlined on focus | Links such as "Log in", "Skip for now" |

States: pressed uses `--primary-pressed`. Disabled uses `--surface-sunken` fill with `--text-muted` text. Loading keeps the button size, replaces the label with a spinner, and locks the form. Disabled buttons should show why in helper text when the reason is not obvious.

### 5.2 Inputs

- 48px high, `--surface` fill, 1px `--border`, `--radius-sm`.
- Label above the field, always visible (no placeholder-only labels). Hint below in `text-small` muted.
- Focus: 2px `--primary` outline with 2px offset.
- Error: border and message in `--problem`, message under the field with an icon. Text comes from `error.fields` in the API response.
- Password has a show/hide toggle. Phone shows the +234 hint. Amount input shows the ₦ prefix and formats with commas as you type.

### 5.3 Errand card (TaskCard)

Used on Browse, Dashboard and My errands.

```
┌──────────────────────────────────────┐
│ Collect my package from the gate      │  title, text-heading, max 2 lines
│ Pickup and delivery · Hall 3 gate     │  text-small muted
│                                       │
│ ₦2,000            Due today, 4:00 PM  │  amount bold tabular, deadline small
│ Ade O. ✓ verified                     │  PublicUser with badge when is_verified_student
└──────────────────────────────────────┘
```

- On Browse, show the amount the runner receives only on the detail screen. The card shows `price_kobo`.
- On My errands, add the status pill at the top right and the next-step line below (from `allowed_actions`).
- Whole card is the tap target and opens S06.

### 5.4 Status pill and money strip

Two separate things. The pill says where the errand is. The strip says where the money is.

**Status pill** (small, `--radius-pill`, icon plus label):

| `task.status` | Label | Colours |
|---|---|---|
| `PENDING_PAYMENT` | Waiting for payment | Muted on `--surface-sunken` |
| `OPEN` | Open | `--primary-pressed` on `--primary-tint` |
| `ACCEPTED` | In progress | `--held` on `--held-tint` |
| `SUBMITTED` | Waiting for your confirmation (poster) or Waiting for confirmation (runner) | `--held` on `--held-tint` |
| `COMPLETED` | Completed | White on `--primary` (filled) |
| `DISPUTED` | Under review | `--problem` on `--problem-tint` |
| `CANCELLED` | Cancelled | Muted on `--surface-sunken` |
| `EXPIRED` | Expired | Muted on `--surface-sunken` |
| `REFUNDED` | Refunded | `--held` on `--held-tint` |

**Money strip** (full-width bar at the top of the Errand detail amount block, with a lock, check or alert icon):

| Situation | Text (poster) | Text (runner) | Colours |
|---|---|---|---|
| `OPEN`, `ACCEPTED`, `SUBMITTED` | ₦2,000 is held safely until you confirm. | ₦1,800 is held and will be released when the poster confirms. | `--held` on `--held-tint`, lock icon |
| `COMPLETED` and `payout_status` = `PENDING` | Sending ₦1,800 to the runner. | Sending ₦1,800 to your account. | `--held` on `--held-tint`, clock icon |
| `COMPLETED` and `payout_status` = `SUCCESS` | Released. ₦1,800 was sent to the runner. | Released. ₦1,800 is on its way to your account ending 1234. | White on `--primary`, check icon |
| `COMPLETED` and `payout_status` = `FAILED` | Payout failed. We are retrying. | Payout failed. Check your payout account. | `--problem` on `--problem-tint`, alert icon |
| `DISPUTED` | Release is paused while we review. | Release is paused while we review. | `--problem` on `--problem-tint`, alert icon |
| `REFUNDED` | ₦2,000 was refunded to your payout account. | n/a | `--held` on `--held-tint` |

Use `runner_receives_kobo` and `fee_kobo` from the API for these figures. Never calculate the fee in the UI.

### 5.5 Progress stepper (signature element)

Four steps in a horizontal row on Errand detail: **Paid, Accepted, Done, Released.**

| Step | Complete when |
|---|---|
| Paid | `status` is `OPEN` or later |
| Accepted | `status` is `ACCEPTED` or later |
| Done | `status` is `SUBMITTED` or later |
| Released | `status` is `COMPLETED` and `payout_status` is `SUCCESS` |

Visual rules:

- Completed step: filled circle in `--primary` with a white check. Current step: 2px `--held` ring with a small dot. Future step: `--border` ring, muted label.
- Connecting lines fill with `--primary` as steps complete.
- Labels sit under each circle in `text-small`. The current step label is bold.
- If `DISPUTED`, the current step shows a `--problem` ring with an alert icon and the line stops there.
- If `CANCELLED`, `EXPIRED` or `REFUNDED`, hide the stepper and show the status pill and money strip only.
- Under the stepper, one plain sentence tells the user what happens next, for example "Waiting for a runner to accept" or "Confirm within 23 hours or the money is released automatically".

**The one animation (release moment).** When `payout_status` changes to `SUCCESS` while the user is looking at the screen: the last circle fills with green, the check draws in over 400ms, one soft ring expands and fades over 600ms, and the money strip changes to the green version. Play it once. If the user opens the screen after release, show the final state with no animation. Respect `prefers-reduced-motion` (skip the ring and draw, just swap the state).

### 5.6 Other components

- **Verified badge:** small check-in-shield icon in `--primary` plus the text "Verified student". Never icon only.
- **Banner (for example "Add your payout account"):** `--primary-tint` fill, 12px radius, one line of text and one text button. Problem banners use `--problem-tint`.
- **Toast:** bottom, above the nav, 4 seconds, `--text` fill with white text. Past tense, same verb as the button ("Payout account saved.").
- **Bottom sheet:** 20px top radius, drag handle, used for confirmations (Confirm and release, Cancel errand, Confirm account name).
- **Category chips:** pill, `--surface-sunken` at rest, `--primary-tint` with a 1.5px `--primary` outline when selected. Single select.
- **Skeleton (ST01):** `--surface-sunken` blocks with a slow shimmer. Same shape and height as the real content so the layout does not jump.
- **Countdown (auto-release):** text only, "Auto-release in 23h 14m", from `auto_release_at`. Update every minute.
- **Account confirmation block (S10):** the resolved account name shown in `text-heading` inside a `--primary-tint` card with the question "Is this you?" and two buttons. Treat this as the most careful screen in the app, because a wrong account cannot be reversed.

---

## 6. Iconography

- One icon set, outline style, 24px, 1.5px stroke. Lucide works well and has everything needed (lock, check, clock, alert-triangle, shield-check, home, search, list, user, bell).
- Icons always accompany a label for status or navigation. Icon-only buttons are only for close, back and the password eye, and each needs an accessible name.
- No illustrations except on empty and result states (ST screens). Keep those simple, one colour (`--primary` on `--primary-tint`), about 120px tall. Drawn with basic shapes is fine.

---

## 7. Writing style

- Sentence case everywhere. Plain words.
- Say "errand" in the UI. Never "task" (that word is for the API only).
- Buttons say what happens: "Request an errand", "Accept errand", "Mark as done", "Confirm and release". Not "Submit" or "Continue".
- The word after an action stays the same: the button says "Save payout account", the toast says "Payout account saved."
- Always say where the money is. "Held until you confirm" is better than "Paid".
- Show amounts as `₦2,000`. Only show kobo when it is not zero (`₦2,050.50`). Use the thousands comma. The API sends kobo, so divide by 100 for display.
- Errors say what happened and what to do. No apologies and no vague text. Example: "That account number didn't match a bank account. Check the number and the bank, then try again."
- Never show raw error codes to users. Map each code to the message in the Screen Specification.
- Empty screens give a next step, for example "No errands yet. Request your first one." with a button.

---

## 8. Motion

- Default: no animation. Transitions of 150ms ease-out for press states and sheet open/close only.
- The only celebratory motion is the release moment in 5.5.
- Honour `prefers-reduced-motion: reduce` by removing all non-essential motion.

---

## 9. Accessibility checklist

- Colour is never the only signal. Every status has a label and an icon.
- Visible keyboard and focus outline on every interactive element (2px `--primary`, 2px offset).
- All inputs have a visible label and linked error text (`aria-describedby`).
- Minimum tap target 48px. Minimum text 12px, body 16px.
- Support text scaling up to 130% without breaking cards or the stepper.
- Test on a real phone outdoors at full brightness before the demo.

---

## 10. Quick reference for the build

1. Add the CSS variables from 2.3 (or the Tailwind config from 2.4) on Day 1, hour 1.
2. Build these components first, because every P0 screen uses them: Button, Input, Errand card, Status pill, Money strip, Bottom nav, Bottom sheet, Toast, Skeleton.
3. Build the stepper and money strip on S06 next. They carry the escrow story in the pitch.
4. Add empty-state illustrations last, only if time remains.
5. Time-box design polish to a few hours in total. Working payments beat pixel polish.

---

## Additions from Figma (onboarding and home)

Tokens added from `docs/design/onboarding` (`Runr · Welcome.png` and `Runr · Home dashboard.png`). All contrast ratios verified against WCAG AA (4.5:1 text, 3:1 large text/icons):

| Token | Value | Use & Contrast |
|---|---|---|
| `--surface-inverse` | `#042312` | Welcome splash background and floating BottomNav pill |
| `--on-inverse` | `#FFFFFF` | Primary text on `--surface-inverse` (16.74:1 AAA) |
| `--on-inverse-muted` | `#B7D3C2` | Secondary text/inactive nav items on `--surface-inverse` (10.45:1 AAA) |
| `--primary-bright` | `#00E676` | Bright emerald welcome name, active nav highlight, raised Post fill (10.03:1 on `--surface-inverse`; `--on-primary` on `--primary-bright` is 10.03:1) |
| `--tint-green` | `#DFF0E4` | Pickup & delivery card illustration background (`--text` on it is 15.59:1) |
| `--tint-green-accent` | `#9CD5AF` | Soft accent fill inside green category illustrations |
| `--tint-warm` | `#F5E6D3` | Shopping card illustration background (`--text` on it is 15.08:1) |
| `--tint-warm-accent` | `#F3C88B` | Soft accent fill inside warm shopping illustrations |
| `--radius-post` | `14px` | Raised Post button inside the floating pill BottomNav |
| `--nav-clearance` | `96px` | Bottom main padding clearing the floating BottomNav and raised Post button |

Note on `--surface-sunken` / `--on-primary-surface`: `#0D3520` (already in 2.3) serves as the active nav icon pill and quote card surface on `--surface-inverse` (`--primary-bright` on `#0D3520` is 8.13:1).
