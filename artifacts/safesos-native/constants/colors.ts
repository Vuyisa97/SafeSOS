/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#F4F7F8',
    tint: '#F15B52',

    // Core surfaces
    background: '#0D1518',
    foreground: '#F4F7F8',

    // Cards / elevated surfaces
    card: '#152126',
    cardForeground: '#F4F7F8',

    // Primary action color (buttons, links, active states)
    primary: '#F15B52',
    primaryForeground: '#FFFFFF',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#1E2D33',
    secondaryForeground: '#D9E4E6',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#1B292F',
    mutedForeground: '#8CA0A5',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#173A3D',
    accentForeground: '#87D5C3',

    // Destructive actions (delete, error states)
    destructive: '#F15B52',
    destructiveForeground: '#FFFFFF',

    // Borders and input outlines
    border: '#26383E',
    input: '#26383E',
  },

  dark: {
    text: '#F4F7F8',
    tint: '#F15B52',
    background: '#0D1518',
    foreground: '#F4F7F8',
    card: '#152126',
    cardForeground: '#F4F7F8',
    primary: '#F15B52',
    primaryForeground: '#FFFFFF',
    secondary: '#1E2D33',
    secondaryForeground: '#D9E4E6',
    muted: '#1B292F',
    mutedForeground: '#8CA0A5',
    accent: '#173A3D',
    accentForeground: '#87D5C3',
    destructive: '#F15B52',
    destructiveForeground: '#FFFFFF',
    border: '#26383E',
    input: '#26383E',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 8,
};

export default colors;
