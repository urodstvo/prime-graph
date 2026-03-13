<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'

import { getOrCreateUserId } from '../lib/userId'

const router = useRouter()
const currentUserId = ref(getOrCreateUserId())
const targetId = ref('')

const openMyGraph = async () => {
  await router.push({ name: 'graph' })
}

const openById = async () => {
  const trimmed = targetId.value.trim()
  if (!trimmed) return
  await router.push({ name: 'user', params: { userId: trimmed } })
}
</script>

<template>
  <div class="page">
    <section class="hero">
      <div class="hero-text">
        <p class="eyebrow">Prime Graph</p>
        <h1>Соберите свой график и поделитесь ссылкой</h1>
        <p class="subtitle">
          Главная страница проекта. Здесь можно быстро перейти к редактору графика или открыть
          график по ID.
        </p>
        <div class="hero-actions">
          <Button label="Открыть мой график" icon="pi pi-chart-line" @click="openMyGraph" />
          <Button
            label="Перейти к редактору"
            icon="pi pi-arrow-right"
            severity="secondary"
            @click="openMyGraph"
          />
        </div>
      </div>
      <Card class="hero-card">
        <template #title>Ваш уникальный ID</template>
        <template #content>
          <div class="id-box">
            <strong>{{ currentUserId }}</strong>
            <span>Ссылка на ваш график: /{{ currentUserId }}</span>
          </div>
        </template>
      </Card>
    </section>

    <section class="open-panel">
      <Card>
        <template #title>Открыть график по ID</template>
        <template #content>
          <div class="open-form">
            <InputText v-model="targetId" placeholder="Введите ID графика" />
            <Button label="Открыть" icon="pi pi-arrow-right" @click="openById" />
          </div>
        </template>
      </Card>
    </section>
  </div>
</template>

<style scoped>
.page {
  padding: 40px clamp(16px, 4vw, 48px) 48px;
  display: grid;
  gap: 24px;
}

.hero {
  display: grid;
  gap: 24px;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  align-items: center;
}

.hero-text {
  display: grid;
  gap: 12px;
}

.eyebrow {
  font-family: 'Space Grotesk', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  font-size: 0.75rem;
  margin: 0;
  color: var(--app-muted);
}

h1 {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: clamp(2rem, 3.5vw, 3rem);
  margin: 0;
}

.subtitle {
  color: var(--app-muted);
  max-width: 520px;
  margin: 0;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-card {
  border-radius: 20px;
}

.id-box {
  display: grid;
  gap: 8px;
  color: var(--app-muted);
}

.id-box strong {
  font-size: 1.1rem;
  color: var(--app-ink);
}

.open-panel :deep(.p-card) {
  border-radius: 18px;
}

.open-form {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.open-form :deep(.p-inputtext) {
  min-width: min(320px, 100%);
}

@media (max-width: 960px) {
  .hero {
    grid-template-columns: 1fr;
  }
}
</style>

