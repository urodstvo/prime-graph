<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <RouterView />
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600&display=swap');

:root {
  color-scheme: light;
  font-family: 'Manrope', system-ui, -apple-system, sans-serif;
  background-color: #f6f4f0;
  --app-ink: #0f172a;
  --app-muted: #5b667a;
  --app-accent: #0f766e;
  --app-accent-strong: #115e59;
  --app-surface: #ffffff;
  --app-surface-alt: #f3f1ea;
  --app-border: #e4e1d8;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  color: var(--app-ink);
  background: radial-gradient(circle at top left, #f9f5f1 0%, #f4efe7 45%, #f6f4f0 100%);
  min-height: 100vh;
}

a {
  color: inherit;
  text-decoration: none;
}

.app-shell {
  min-height: 100vh;
}
</style>

