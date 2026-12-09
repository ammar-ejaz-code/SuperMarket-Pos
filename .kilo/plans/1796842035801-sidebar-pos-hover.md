# Plan: Sidebar-Only Navigation + POS Hover Clarity

## Goal
Replace top navbar with the existing sidebar across all roles/pages and improve POS product card hover clarity.

## Changes
1. `src/app/layout.tsx`
   - Remove `Navbar` import/render.
   - Import `Sidebar`.
   - Wrap layout in flex row: sidebar + main.
   - Keep sidebar hidden on `/login` (Sidebar already handles this).

2. POS hover (`src/app/pos/page.tsx`)
   - Update product card hover classes for clearer affordance: brighter border, stronger shadow, slight scale.
   - Ensure text contrast on hover.

## Validation
- Run lint/typecheck.
- Verify sidebar visible on all roles and pages except login.
- Verify POS cards hover clearly.

## Risks
- Layout shift if sidebar sticky; ensure main flex-1.
