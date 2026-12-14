# Pigeon Apps — Design System (MASTER.md)

**Target Audience:** Colombófilos (pigeon fanciers & breeders) aged 50+ using mobile phones (outdoors in the loft) and desktop web (Vercel).
**Style Direction:** Accessible & Ethical + Classic Heritage Loft ("Cuaderno del Palomar")
**Generated with:** `ui-ux-pro-max`

## 1. Design Principles for 50+ Colombófilos

1. **Zero Squinting (High Legibility):** Body text >= 16px, labels >= 16px semibold, ring numbers (`anillo`) in prominent high-contrast badges.
2. **Sunlight & Senior-Safe Contrast (WCAG AAA target >= 7:1):** Warm ivory paper background (`#F6F4EE`) to cut glare, pure white cards (`#FFFFFF`) with clear borders (`#D6D1C4`), and deep warm charcoal ink (`#1C1917`). Never use faint gray text (`#9CA3AF` or `#6B7280` on gray).
3. **Generous Touch Targets:** All interactive buttons, inputs, tabs, and chips >= 48px–54px tall, using `Pressable` with unmistakable visual press feedback.
4. **No Emojis as Structural Icons:** Consistent vector iconography via `@expo/vector-icons/MaterialCommunityIcons`.
5. **Color Is Never the Only Indicator:** Sex (Macho / Hembra) and Status (Activa / Vendida / Retirada / Fallecida) always combine distinct color + border + icon + explicit Spanish text label.
6. **Uncluttered Responsive Layout:** Centered max-width (`max-w-3xl`) on web/tablet so lines stay readable and cards never stretch across wide monitors.

## 2. Color Tokens

| Token | Hex | Contrast on White / Usage |
|-------|-----|---------------------------|
| `primary` | `#166534` | Deep Loft Forest Green (7.1:1 on `#FFFFFF`) — Primary actions, header, active tab |
| `primary-dark` | `#14532D` | Pressed / deep header accent |
| `primary-soft` | `#E8F5EC` | Soft green badge / icon tint |
| `accent` | `#9A6700` | Harvest Brass / Ring Gold (5.1:1) — Ring highlights, accents |
| `accent-soft` | `#FEF3C7` | Warm gold badge background for Anillo / highlights |
| `canvas` | `#F6F4EE` | Warm Ivory Paper app background (reduces screen glare) |
| `surface` | `#FFFFFF` | Card and modal background |
| `surface-muted` | `#EFECE3` | Subtle section tint / unselected chip |
| `ink` | `#1C1917` | Primary text (16.5:1 on white) |
| `ink-secondary` | `#44403C` | Secondary text / labels (9.5:1 on white) |
| `border-strong` | `#D6D1C4` | Clear card & input borders |
| `male-bg` / `male-ink` | `#DBEAFE` / `#1E40AF` | Macho semantic pair (border `#93C5FD`) |
| `female-bg` / `female-ink` | `#FCE7F3` / `#9D174D` | Hembra semantic pair (border `#F9A8D4`) |
| `danger` / `danger-soft` | `#B91C1C` / `#FEE2E2` | Destructive actions & errors |

## 3. Typography

- **Primary Font (Web):** `Atkinson Hyperlegible` (Braille Institute) — engineered specifically for older adults & low vision, distinguishing `0/O`, `1/I/l`, `5/S` for ring numbers.
- **Native Fallback:** System UI sans-serif with bold weights and tabular numerals (`tabular-nums`).
- **Scale:**
  - Page Title: `28px–32px` ExtraBold (`leading-tight`)
  - Section Title: `20px–22px` Bold
  - Card Title / Name: `20px` Bold
  - Ring Number (`anillo`): `16px–17px` Bold uppercase tracking-wide
  - Body / Form Input: `17px–18px` Medium/Regular
  - Label / Badge: `15px–16px` Semibold (minimum `14px` anywhere)

## 4. Component Standards

- **Inputs:** White fill, `2px` border (`#D6D1C4`, focus `#166534`), `min-h-[54px]`, `text-lg` (`18px`), dark ink placeholder (`#78716C`).
- **Primary Button:** `bg-primary`, `min-h-[54px]`, `rounded-2xl`, `text-lg font-bold text-white`, clear icon + label.
- **Tab Bar:** Large 28px icons + 14px bold labels in Spanish (`Inicio`, `Palomas`, `Perfil`), `minHeight: 76px`, clear active indicator.
- **Pedigree Tree:** Formal 3-generation certificate layout (4 Grandparents → 2 Parents → Selected Pigeon → Offspring) with clear role subtitles and tap-to-open navigation.
