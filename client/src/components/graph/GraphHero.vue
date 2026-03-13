<script setup lang="ts">
defineProps<{
  currentUserId: string
  activeUserId: string
  isViewingOwnGraph: boolean
}>()
</script>

<template>
  <header class="hero">
    <div>
      <p class="eyebrow">Prime Graph</p>
      <h1>Линейный график по вашим точкам</h1>
      <p class="subtitle">
        Создавайте, публикуйте и делитесь своими наборами точек. Ссылка на график привязана к
        вашему уникальному ID.
      </p>
    </div>
    <div class="hero-meta">
      <div class="meta-card">
        <span>Ваш ID</span>
        <strong>{{ currentUserId }}</strong>
      </div>
      <div class="meta-card" v-if="!isViewingOwnGraph">
        <span>Сейчас вы смотрите</span>
        <strong>{{ activeUserId }}</strong>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hero {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.eyebrow {
  font-family: 'Space Grotesk', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font-size: 0.75rem;
  margin: 0 0 8px;
  color: var(--app-muted);
}

h1 {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: clamp(2rem, 3.5vw, 3rem);
  margin: 0 0 8px;
}

.subtitle {
  max-width: 560px;
  color: var(--app-muted);
  margin: 0;
}

.hero-meta {
  display: grid;
  gap: 12px;
  min-width: 240px;
}

.meta-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 16px;
  padding: 12px 16px;
  display: grid;
  gap: 6px;
  font-size: 0.9rem;
}

.meta-card span {
  color: var(--app-muted);
  font-size: 0.8rem;
}
</style>
