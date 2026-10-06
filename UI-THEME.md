# API — UI Theme & Component Guide

> **For AI agents & developers:** Read this file **before** creating or editing any React page, layout, or UI component.

**Stack:** Laravel + React (Vite) + Tailwind CSS v4 + shadcn/ui + lucide-react

---

## Reference files (read first)

| File | Purpose |
|------|---------|
| `resources/css/app.css` | **Single source of truth** for all colors & component classes |
| `resources/js/src/pages/auth/login.jsx` | Auth form patterns, step UI, alerts |
| `resources/js/src/layouts/GuestLayout.jsx` | Public / login pages layout |
| `resources/js/src/layouts/AppLayout.jsx` | Authenticated app pages layout |
| `resources/js/src/pages/auth/profile.jsx` | App page cards, sections, info fields |

---

## Theme rules (strict)

### 1. Colors — only from `app.css`

All brand and semantic colors live in `:root` inside `resources/css/app.css`.

```css
/* Change theme ONLY here — never in JSX */
--primary: #244677;
--brand-dark: #0F1E4A;
--brand-mid: #1E3A8A;
--brand-light: #3B6EBB;
--accent: #D97706;
--background: #F8FAFC;
--foreground: #0F172A;
/* ... see app.css for full list */
```

**DO:**
- `bg-primary`, `text-muted-foreground`, `border-border`, `from-brand-dark`
- `bg-success-muted`, `text-destructive`, `ring-ring`

**DO NOT:**
- Hardcode hex/rgb in JSX: `#244677`, `bg-blue-600`, `text-gray-500`
- Add new color variables in component files
- Use Tailwind default palette (`blue-500`, `slate-400`, etc.) for brand UI

### 2. No dark mode

Do not add `.dark` blocks, `dark:` variants, or theme toggles. App is light-only.

### 3. Typography

| Use | Class | Font |
|-----|-------|------|
| Body text | `font-sans` (default on `html`) | Plus Jakarta Sans |
| Headings / titles | `font-heading` | Outfit |

```jsx
<h1 className="font-heading text-2xl font-bold text-foreground">Title</h1>
<p className="text-sm text-muted-foreground">Subtitle or helper text</p>
```

---

## Component usage

### Buttons

Always use shadcn `Button` from `@/components/ui/button`.

```jsx
import { Button } from "@/components/ui/button";

// Primary CTA (forms, main actions)
<Button variant="brand" size="xl" className="w-full">Continue</Button>

// Strong / dark CTA
<Button variant="brand-dark" size="xl">Submit</Button>

// Secondary actions
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Back</Button>

// Destructive
<Button variant="destructive">Delete</Button>
```

Never create custom button CSS classes or raw `<button>` with hardcoded colors for primary actions.

### Form inputs

| Need | Component | Import |
|------|-----------|--------|
| Label + simple field | `VInput` | `@/components/vui/VInput` |
| Label + prefix/icon (+91, etc.) | `VInputGroup` | `@/components/vui/VInputGroup` |
| Password with show/hide | `VInputGroupPassword` | `@/components/vui/VInputGroupPassword` |
| Special UI (OTP boxes, etc.) | shadcn `Input` | `@/components/ui/input` |

```jsx
<VInput
    id="name"
    label="Full Name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    error={errors.name}
    placeholder="Enter name"
/>

<VInputGroup
    id="phone"
    label="Mobile Number"
    prefix="+91"
    value={phone}
    onChange={handlePhoneChange}
    error={error}
/>
```

Labels must use: `text-sm font-medium text-muted-foreground`  
Field errors: `text-xs text-destructive`

### Icons

Use **lucide-react** only. Standard size: `className="size-4"` or `h-4 w-4`.

---

## Styling approach

**`app.css` = theme tokens only** (`:root` colors, fonts, base styles).  
**Do NOT add page-specific `@layer components` classes.**

Use **Tailwind utility classes inline in JSX** with theme tokens:

```jsx
{/* Card */}
<div className="rounded-xl border border-border bg-card p-4">...</div>

{/* Error alert */}
<div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive">
    {errorMessage}
</div>

{/* Badge */}
<span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
    Active
</span>
```

Only extract a shared React component if the same UI repeats across many pages — not a CSS class in `app.css`.

---

## Layout rules

| Page type | Layout | Route setup |
|-----------|--------|-------------|
| Login, public auth | `GuestLayout` | Wrap in `Routes.jsx` under `/auth` |
| Authenticated pages | `AppLayout` inside `ProtectedRoute` | Same `/auth` tree |

Guest layout structure:
- Desktop: split screen (brand panel left, form right)
- Mobile: compact header + centered form + footer

New auth pages → render inside `<GuestLayout />` via `<Outlet />`.  
New app pages → render inside `<AppLayout />`.

---

## Common Tailwind patterns

### Page shell
```jsx
<div className="min-h-screen bg-background text-foreground">
```

### Section card (app pages)
```jsx
<div className="rounded-xl border border-border bg-card shadow-xs">
    <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-3.5" />
        </div>
        <h3 className="text-[13px] font-semibold text-foreground">Section Title</h3>
    </div>
    <div className="p-4 sm:p-5">{children}</div>
</div>
```

### Icon highlight boxes
```jsx
<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
    <Icon className="size-4" />
</div>
```

---

## Code style

1. **Minimal diff** — only change what the task requires
2. **Reuse existing components** — do not duplicate VInput/Button patterns
3. **Match existing pages** — follow `login.jsx` and `profile.jsx` spacing & structure
4. **No new design system** — extend the current tokens and components
5. After UI changes, run: `npm run build`

---

## Quick checklist (before submitting)

- [ ] No hardcoded colors in JSX
- [ ] Used `Button`, `VInput` / `VInputGroup` where applicable
- [ ] Correct layout (`GuestLayout` vs `AppLayout`)
- [ ] Labels use `text-muted-foreground`
- [ ] Alerts use theme tokens (destructive / success-muted) — Tailwind inline
- [ ] Icons from lucide-react
- [ ] No dark mode classes
- [ ] Build passes: `npm run build`
