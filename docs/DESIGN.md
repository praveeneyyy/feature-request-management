# Design System — FeatureFlow

## Visual Direction
Restrained, Swiss-inspired enterprise software aesthetic inspired by Linear, Vercel, Attio, and Stripe. Hierarchy comes from typography, 1px borders, alignment, and spacing rather than gradients, glows, or heavy shadows.

## Color Tokens

### Light Theme (Default)
- Background: `#FAFAFA`
- Primary Surface: `#FFFFFF`
- Secondary Surface: `#F5F5F5`
- Primary Text: `#171717`
- Secondary Text: `#737373`
- Muted Text: `#A3A3A3`
- Borders: `#E5E5E5`
- Primary Action: `#171717` (Text: `#FFFFFF`)
- Accent: `#315CDB`

### Dark Theme
- Background: `#101010`
- Primary Surface: `#171717`
- Secondary Surface: `#1C1C1C`
- Primary Text: `#F5F5F5`
- Secondary Text: `#A3A3A3`
- Muted Text: `#737373`
- Borders: `#2B2B2B`
- Primary Action: `#F5F5F5` (Text: `#171717`)
- Accent: `#315CDB`

## Typography
- **Interface**: `Inter` (14px base body, 26px page titles, 13–14px table rows)
- **Technical Metadata / IDs / Dates**: `Geist Mono`

## Accessibility & Motion
- Visible focus rings (`:focus-visible`) on all interactive elements.
- `prefers-reduced-motion` disables non-essential transitions.
- Statuses pair a semantic colored dot with readable text (`StatusBadge`).
