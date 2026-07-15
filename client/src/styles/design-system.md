**MediConnect Design System**

Purpose
- Single source of truth for colors, typography, spacing, radii, shadows, animation, and common component guidelines.
- Helps keep the UI coherent and easy to maintain as the product grows.

Tokens
- Color (hex)
  - Primary: #2563EB
  - Secondary: #10B981
  - Accent: #38BDF8
  - Background: #F8FAFC
  - Card: #FFFFFF
  - Text Primary: #0F172A
  - Text Muted: #64748B
  - Success: #22C55E
  - Warning: #F59E0B
  - Danger: #EF4444
  - Border: #E2E8F0

- Typography
  - Font families: `Inter`, fallback `Poppins`, then system fonts
  - Headings: large, bold — H1 40–48px (desktop), H2 28–34px, H3 20–24px
  - Body: 16px / 1.5 line-height
  - Small: 13–14px

- Spacing
  - 8px grid as base unit. Use multiples: 8, 16, 24, 32, 40, 48, 64
  - Tailwind mapping: prefer `p-2` / `p-4` etc. (project uses Tailwind spacing scale)

- Radii
  - Soft rounded: 12px
  - Large / card: 16px (rounded-lg)
  - Extra large: 20px (rounded-xl)

- Shadows
  - Soft: 0 8px 24px rgba(15,23,42,0.06)
  - Glass: 0 6px 20px rgba(2,6,23,0.06)

- Elevation and motion
  - Animations: `fade-in`, `lift`, `shimmer`, `pulse-slow`
  - Duration baseline: 200–300ms for micros, 350–650ms for page transitions
  - Respect `prefers-reduced-motion`

How this maps to the codebase
- `tailwind.config.js` — color tokens, radii, fonts, shadows, animation names are defined there.
- `src/styles.css` — CSS variables (`--primary`, `--bg`, etc.), helpers like `.glass`, `.btn-primary`, `.skeleton`, and `.animate-fade`.

Component guidelines
- Navbar
  - Floating glass navbar with blur and subtle shadow (`backdrop-blur`, `.glass`, `.shadow-glass`)
  - Compact search in the center, icons on right, primary CTAs on left

- Medicine card
  - White card, large image, seller badge, price + MRP, discount ribbon, rounded corners (16px), hover lift (translateY -4 to -6px) and soft shadow
  - Buttons: primary (`.btn-primary`) for Add/Buy actions, secondary for wishlist/quick actions

- Buttons
  - Use `.btn` base: rounded-2xl, consistent padding, scale on hover
  - Primary: gradient or `--primary` background with white text
  - Use disabled and loading states (reduced opacity and cursor)

- Forms
  - Floating labels optional; inputs use rounded-xl corners, subtle border, and 8px spacing
  - Validation messages appear under inputs with color tokens (danger/warning)

- Cart & Checkout
  - Sticky order summary, animated price updates, skeleton loaders for items while fetching
  - Multi-step checkout with progress indicator; keep the right column sticky summarizing totals

Accessibility
- Ensure color contrast meets WCAG AA for text and controls.
- Provide keyboard focus styles (outline-offset, visible ring) and ARIA attributes on interactive controls.
- Respect reduced-motion preference — avoid non-essential motion.

Performance & assets
- Lazy-load large images; use low-res placeholders or SVG illustrations for hero and badges.
- Prefer inline SVGs for icons when possible (small, crisp, easily styled).

Examples (Tailwind utilities)
- Primary button: `class="btn-primary"` (maps to `.btn` + primary styles)
- Card: `class="rounded-xl bg-card p-4 shadow-soft transition-transform hover:-translate-y-1"`
- Glass container: `class="glass p-4 rounded-xl"`

Files to reference
- `tailwind.config.js` — token definitions
- `src/styles.css` — base tokens and helpers
- `src/components/MedicineCard.jsx` — example card implementation

Notes & next steps
- Add a living component gallery (Storybook or simple `/design` route) showing each component and states.
- Add a small JSON tokens file (`src/styles/tokens.json`) for integration with design tools and automated theming.

Design decisions summary
- Minimal, airy layout with 8px grid spacing, premium soft shadows, glassmorphism where useful, and subtle micro-interactions. Keep UI consistent by using tokens and Tailwind utilities defined above.
