# Visual Regression Checklist

This checklist ensures icon visibility and color contrast work correctly across light and dark modes.

## Icon Visibility Rules

### Stats Cards (Colored Backgrounds)
Stats cards use solid colored backgrounds with white icons:
- Background: `bg-stats-{color}` (solid HSL color)
- Icon color: `text-white`
- ✅ Works in both light and dark modes

**Available stat colors:**
- `bg-stats-blue` / `text-stats-blue`
- `bg-stats-green` / `text-stats-green`
- `bg-stats-orange` / `text-stats-orange`
- `bg-stats-cyan` / `text-stats-cyan`
- `bg-stats-coral` / `text-stats-coral`
- `bg-stats-salmon` / `text-stats-salmon`
- `bg-stats-teal` / `text-stats-teal`

### Page Headers & General Icons
Use semantic tokens for proper light/dark contrast:
- Background: `bg-primary/10` (transparent overlay)
- Icon color: `text-primary`
- ✅ Automatically adapts to both modes

### Sidebar Icons
- Active: `text-primary` or `text-sidebar-primary`
- Inactive: `text-muted-foreground`
- ✅ Uses semantic tokens

---

## Pre-Release Checklist

### Pages to Test
Run through each page in **both light AND dark mode**:

| Page | Stats Cards | Header Icons | Action Buttons | Status |
|------|-------------|--------------|----------------|--------|
| Dashboard | 4 stats cards | N/A | Quick actions | ☐ |
| Orders | N/A | N/A | Status badges | ☐ |
| Customers | N/A | N/A | Action buttons | ☐ |
| Services | 3 stats cards | Service icons | Add/Edit/Delete | ☐ |
| Reports | 4 stats cards | Tab icons | Export button | ☐ |
| Staff | 4 stats cards | Role badges | Role selector | ☐ |
| Settings | 4 stats cards | Tab icons | Save buttons | ☐ |

### Test Procedure
1. Toggle to **Light Mode**
2. Visit each page listed above
3. Verify:
   - [ ] All icons are visible (not white-on-white)
   - [ ] Icon containers have visible backgrounds
   - [ ] Text has sufficient contrast
4. Toggle to **Dark Mode**
5. Repeat verification for all pages

### Common Issues & Fixes

| Problem | Cause | Solution |
|---------|-------|----------|
| White icon invisible on light bg | `text-white` on transparent bg | Use solid `bg-stats-{color}` |
| Colored icon invisible on dark bg | Low-contrast text color | Use semantic `text-primary` |
| Badge not visible | Wrong variant | Check Badge component variants |

---

## CSS Token Reference

### Light Mode Defaults (`:root`)
```css
--primary: 174 72% 40%;          /* Teal */
--stats-blue: 217 91% 60%;       /* Blue */
--stats-green: 160 84% 39%;      /* Green */
--stats-orange: 38 92% 50%;      /* Orange */
```

### Dark Mode Overrides (`.dark`)
```css
--primary: 174 72% 50%;          /* Brighter teal */
--stats-blue: 217 91% 65%;       /* Brighter blue */
--stats-green: 160 84% 45%;      /* Brighter green */
--stats-orange: 38 92% 55%;      /* Brighter orange */
```

---

## Component Patterns

### ✅ Correct: Stats Card Icon
```tsx
<div className="p-3 rounded-xl bg-stats-blue">
  <Icon className="h-6 w-6 text-white" />
</div>
```

### ✅ Correct: Page Header Icon
```tsx
<div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
  <Icon className="h-5 w-5 text-primary" />
</div>
```

### ❌ Incorrect: Transparent bg with white icon
```tsx
<div className="p-3 rounded-xl bg-stats-blue/10">
  <Icon className="h-6 w-6 text-white" />  {/* INVISIBLE in light mode! */}
</div>
```

---

## Adding New Icons

When adding icons to the codebase:

1. **Determine context:**
   - Stats card? Use `bg-stats-{color}` + `text-white`
   - Header/nav? Use `bg-primary/10` + `text-primary`
   - Inline text? Use `text-muted-foreground` or `text-foreground`

2. **Test both modes** before committing

3. **Update this checklist** if adding new pages with icons
