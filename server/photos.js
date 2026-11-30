'use strict';

// Placeholder artwork generated locally, so no third-party image service
// learns which profiles are being viewed.
function placeholderPhoto(id, name) {
  const hue = (id * 47) % 360;
  const initial = name.charAt(0).toUpperCase().replace(/[^A-Z]/g, '?');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="hsl(${hue} 80% 82%)"/>
    <stop offset="1" stop-color="hsl(${(hue + 60) % 360} 70% 62%)"/>
  </linearGradient></defs>
  <rect width="400" height="400" fill="url(#g)"/>
  <circle cx="${70 + (id * 31) % 80}" cy="90" r="46" fill="#fff" opacity=".35"/>
  <circle cx="200" cy="200" r="92" fill="#fff" opacity=".85"/>
  <text x="200" y="236" text-anchor="middle" font-family="system-ui, sans-serif" font-size="104" font-weight="700" fill="hsl(${hue} 45% 28%)">${initial}</text>
</svg>`;
}

module.exports = { placeholderPhoto };
