// Self-hosted fonts (Vite bundles the woff2 at build time, no CDN dependency).
// Manrope + JetBrains Mono ship the vietnamese subset for correct diacritics on
// body and code. Sora has no vietnamese subset, so vietnamese headings fall back
// to Manrope Variable via the --font-display stack in global.css.
import '@fontsource-variable/sora';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
