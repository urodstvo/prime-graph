<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Card from 'primevue/card'
import Tag from 'primevue/tag'
import Chart from 'primevue/chart'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

import { getOrCreateUserId } from '../lib/userId'
import {
  type GraphPayload,
  type GraphPoint,
  type GraphSummary,
  getGraphById,
  listGraphs,
  saveGraphById,
} from '../lib/graphApi'

const router = useRouter()
const route = useRoute()
const toast = useToast()

const currentUserId = ref(getOrCreateUserId())
const activeUserId = computed(() => (route.params.userId as string | undefined) ?? currentUserId.value)

const title = ref('Мой график')
const points = ref<GraphPoint[]>([
  { x: 0, y: 2 },
  { x: 1, y: 4 },
  { x: 2, y: 3 },
  { x: 3, y: 5 },
])

const newPointX = ref<number | null>(null)
const newPointY = ref<number | null>(null)

const savedGraphs = ref<GraphSummary[]>([])
const isLoading = ref(false)
const isSaving = ref(false)
const chartRef = ref()

const isViewingOwnGraph = computed(() => activeUserId.value === currentUserId.value)

const sortedPoints = computed(() => [...points.value].sort((a, b) => a.x - b.x))

const chartData = computed(() => ({
  datasets: [
    {
      label: title.value,
      data: sortedPoints.value.map((point) => ({ x: point.x, y: point.y })),
      parsing: false,
      borderColor: '#0f766e',
      backgroundColor: 'rgba(15, 118, 110, 0.12)',
      borderWidth: 3,
      tension: 0.35,
      pointRadius: 5,
      pointHoverRadius: 7,
    },
  ],
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: '#0f172a',
      titleColor: '#f8fafc',
      bodyColor: '#f8fafc',
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      type: 'linear',
      grid: { color: 'rgba(15, 23, 42, 0.08)' },
      ticks: { color: '#4b5563' },
    },
    y: {
      grid: { color: 'rgba(15, 23, 42, 0.08)' },
      ticks: { color: '#4b5563' },
    },
  },
}))

const addPoint = () => {
  if (newPointX.value === null || newPointY.value === null) {
    toast.add({
      severity: 'warn',
      summary: 'Введите обе координаты',
      life: 2200,
    })
    return
  }

  points.value = [...points.value, { x: newPointX.value, y: newPointY.value }]
  newPointX.value = null
  newPointY.value = null
}

const removePoint = (target: GraphPoint) => {
  const index = points.value.findIndex((point) => point.x === target.x && point.y === target.y)
  if (index === -1) return
  points.value = points.value.filter((_, i) => i !== index)
}

const refreshGraphs = async () => {
  try {
    isLoading.value = true
    savedGraphs.value = await listGraphs()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Не удалось загрузить список графиков',
      detail: error instanceof Error ? error.message : undefined,
      life: 2600,
    })
  } finally {
    isLoading.value = false
  }
}

const loadGraph = async (id: string) => {
  try {
    isLoading.value = true
    const graph = await getGraphById(id)
    if (!graph) {
      if (id !== currentUserId.value) {
        toast.add({
          severity: 'warn',
          summary: 'График не найден',
          life: 2200,
        })
      }
      return
    }
    title.value = graph.title || `График ${graph.id}`
    points.value = graph.points ?? []
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Не удалось загрузить график',
      detail: error instanceof Error ? error.message : undefined,
      life: 2600,
    })
  } finally {
    isLoading.value = false
  }
}

const publishGraph = async () => {
  const payload: GraphPayload = {
    id: currentUserId.value,
    title: title.value.trim() || `График ${currentUserId.value}`,
    points: points.value,
    updatedAt: new Date().toISOString(),
  }

  try {
    isSaving.value = true
    await saveGraphById(payload)
    toast.add({
      severity: 'success',
      summary: 'График опубликован',
      life: 2000,
    })
    await refreshGraphs()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Не удалось сохранить график',
      detail: error instanceof Error ? error.message : undefined,
      life: 2600,
    })
  } finally {
    isSaving.value = false
  }
}

const exportChart = () => {
  const chartInstance = chartRef.value?.chart
  if (!chartInstance) {
    toast.add({ severity: 'warn', summary: 'График еще не готов', life: 1800 })
    return
  }
  const url = chartInstance.toBase64Image()
  const link = document.createElement('a')
  link.href = url
  link.download = `prime-graph-${activeUserId.value}.png`
  link.click()
}

const navigateToGraph = async (id: string) => {
  await router.push({ name: 'user', params: { userId: id } })
}

watch(
  () => route.params.userId,
  async (value) => {
    const id = value as string | undefined
    if (id) {
      await loadGraph(id)
    } else {
      await loadGraph(currentUserId.value)
    }
  },
  { immediate: true },
)

onMounted(async () => {
  await refreshGraphs()
})
</script>

<template>
  <div class="page">
    <Toast />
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

    <main class="layout">
      <section class="chart-area">
        <Card class="chart-card">
          <template #title>
            <div class="chart-title">
              <InputText v-model="title" placeholder="Название графика" />
              <Tag :value="sortedPoints.length + ' точек'" severity="info" />
            </div>
          </template>
          <template #content>
            <div class="chart-wrapper">
              <Chart ref="chartRef" type="line" :data="chartData" :options="chartOptions" />
            </div>
          </template>
        </Card>

        <Card class="form-card">
          <template #title>Новые точки</template>
          <template #content>
            <div class="point-form">
              <div class="field">
                <label>X</label>
                <InputNumber v-model="newPointX" :min="-999" :max="999" :step="1" showButtons />
              </div>
              <div class="field">
                <label>Y</label>
                <InputNumber v-model="newPointY" :min="-999" :max="999" :step="1" showButtons />
              </div>
              <Button label="Добавить точку" icon="pi pi-plus" @click="addPoint" />
            </div>

            <div class="points-list">
              <div v-if="sortedPoints.length === 0" class="empty">Пока нет точек</div>
              <div v-else class="chips">
                <div v-for="(point, index) in sortedPoints" :key="`${point.x}-${point.y}-${index}`" class="chip">
                  <span>{{ point.x }} • {{ point.y }}</span>
                  <Button
                    icon="pi pi-times"
                    severity="secondary"
                    text
                    rounded
                    @click="removePoint(point)"
                    aria-label="Удалить точку"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </section>

      <aside class="side-panel">
        <Card class="side-card">
          <template #title>Сохраненные графики</template>
          <template #content>
            <div class="side-actions">
              <Button
                label="Опубликовать"
                icon="pi pi-cloud-upload"
                :loading="isSaving"
                @click="publishGraph"
              />
              <Button
                label="Экспорт PNG"
                icon="pi pi-image"
                severity="secondary"
                @click="exportChart"
              />
            </div>

            <div class="share-row">
              <span>Ссылка для открытия:</span>
              <code>{{ '/' + activeUserId }}</code>
            </div>

            <div class="list">
              <div v-if="isLoading" class="empty">Загрузка...</div>
              <div v-else-if="savedGraphs.length === 0" class="empty">Пока нет сохраненных графиков</div>
              <button
                v-for="graph in savedGraphs"
                :key="graph.id"
                class="list-item"
                type="button"
                @click="navigateToGraph(graph.id)"
              >
                <div>
                  <strong>{{ graph.title || 'Без названия' }}</strong>
                  <small>{{ new Date(graph.updatedAt).toLocaleString() }}</small>
                </div>
                <span class="pill" :class="{ active: graph.id === activeUserId }">
                  {{ graph.id === currentUserId ? 'мой' : 'общий' }}
                </span>
              </button>
            </div>
          </template>
        </Card>
      </aside>
    </main>
  </div>
</template>

<style scoped>
.page {
  padding: 32px clamp(16px, 4vw, 48px) 48px;
}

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

.layout {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(260px, 1.1fr);
  gap: 24px;
}

.chart-area {
  display: grid;
  gap: 20px;
}

.chart-card {
  border-radius: 22px;
  overflow: hidden;
}

.chart-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.chart-title :deep(.p-inputtext) {
  width: min(320px, 60vw);
}

.chart-wrapper {
  min-height: 360px;
  height: clamp(360px, 50vh, 520px);
}

.form-card {
  border-radius: 18px;
}

.point-form {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  align-items: end;
}

.field {
  display: grid;
  gap: 6px;
}

.field label {
  font-size: 0.85rem;
  color: var(--app-muted);
}

.points-list {
  margin-top: 20px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  background: var(--app-surface-alt);
  border-radius: 999px;
  padding: 6px 10px 6px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #ece7de;
}

.side-panel {
  position: sticky;
  top: 24px;
  height: fit-content;
}

.side-card {
  border-radius: 22px;
}

.side-actions {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
}

.share-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--app-surface-alt);
  border-radius: 14px;
  padding: 10px 12px;
  margin-bottom: 16px;
  font-size: 0.85rem;
}

.share-row code {
  font-family: 'Space Grotesk', sans-serif;
  background: transparent;
  color: var(--app-accent);
}

.list {
  display: grid;
  gap: 10px;
}

.list-item {
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.list-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
}

.list-item small {
  display: block;
  color: var(--app-muted);
  margin-top: 4px;
}

.pill {
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 999px;
  background: #e8f5f3;
  color: var(--app-accent-strong);
}

.pill.active {
  background: #0f766e;
  color: #ffffff;
}

.empty {
  color: var(--app-muted);
  font-size: 0.9rem;
}

@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .side-panel {
    position: static;
  }
}
</style>
