<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

import { getOrCreateUserId } from '../lib/userId'
import {
  type GraphPayload,
  type GraphPoint,
  type GraphSummary,
  deleteGraphById,
  getGraphById,
  listGraphs,
  saveGraphById,
} from '../lib/graphApi'

import GraphHero from '../components/graph/GraphHero.vue'
import GraphChartCard from '../components/graph/GraphChartCard.vue'
import PointEditor from '../components/graph/PointEditor.vue'
import SavedGraphsPanel from '../components/graph/SavedGraphsPanel.vue'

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

const savedGraphs = ref<GraphSummary[]>([])
const isLoading = ref(false)
const isSaving = ref(false)
const chartCardRef = ref<{ getChart: () => { toBase64Image: () => string } } | null>(null)

const isViewingOwnGraph = computed(() => activeUserId.value === currentUserId.value)

const buildGraphId = (userId: string, graphTitle: string) => {
  const normalized = encodeURIComponent(graphTitle.trim().toLowerCase())
  const suffix = normalized.length > 0 ? normalized : 'untitled'
  return `${userId}::${suffix}`
}

const currentGraphId = computed(() => buildGraphId(currentUserId.value, title.value))
const shareGraphId = computed(() => (route.params.userId as string | undefined) ?? currentGraphId.value)
const draftKeyPrefix = 'primegraph_draft_'
const lastDraftKey = 'primegraph_last_draft'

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

const addPoint = (point: GraphPoint) => {
  points.value = [...points.value, point]
  saveCachedGraph()
}

const updatePoint = (payload: { index: number; point: GraphPoint }) => {
  points.value = points.value.map((item, index) => (index === payload.index ? payload.point : item))
  saveCachedGraph()
}

const removePoint = (index: number) => {
  points.value = points.value.filter((_, i) => i !== index)
  saveCachedGraph()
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

const loadCachedGraph = () => {
  const lastDraftId = localStorage.getItem(lastDraftKey)
  const key = lastDraftId ? `${draftKeyPrefix}${lastDraftId}` : `${draftKeyPrefix}${currentGraphId.value}`
  const raw = localStorage.getItem(key)
  if (!raw) return
  try {
    const payload = JSON.parse(raw) as GraphPayload
    title.value = payload.title || title.value
    points.value = payload.points ?? points.value
  } catch {
    return
  }
}

const saveCachedGraph = () => {
  if (!isViewingOwnGraph.value) return
  const payload: GraphPayload = {
    id: currentGraphId.value,
    title: title.value,
    points: points.value,
    updatedAt: new Date().toISOString(),
  }
  const key = `${draftKeyPrefix}${currentGraphId.value}`
  localStorage.setItem(key, JSON.stringify(payload))
  localStorage.setItem(lastDraftKey, currentGraphId.value)
}

const publishGraph = async () => {
  const payload: GraphPayload = {
    id: currentGraphId.value,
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
    if (route.params.userId !== currentGraphId.value) {
      await router.push({ name: 'user', params: { userId: currentGraphId.value } })
    }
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

const unpublishGraph = async () => {
  try {
    isSaving.value = true
    await deleteGraphById(currentGraphId.value)
    toast.add({
      severity: 'success',
      summary: 'Публикация снята',
      life: 2000,
    })
    await refreshGraphs()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Не удалось снять публикацию',
      detail: error instanceof Error ? error.message : undefined,
      life: 2600,
    })
  } finally {
    isSaving.value = false
  }
}
const exportChart = () => {
  const chartInstance = chartCardRef.value?.getChart?.()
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

const handleInvalidAdd = () => {
  toast.add({
    severity: 'warn',
    summary: 'Введите обе координаты',
    life: 2200,
  })
}

const publishLabel = computed(() =>
  savedGraphs.value.some((graph) => graph.id === currentGraphId.value) ? 'Обновить публикацию' : 'Опубликовать',
)
const canUnpublish = computed(() => savedGraphs.value.some((graph) => graph.id === currentGraphId.value))

watch(
  () => route.params.userId,
  async (value) => {
    const id = value as string | undefined
    if (id) {
      await loadGraph(id)
    } else {
      loadCachedGraph()
      await loadGraph(currentUserId.value)
    }
  },
  { immediate: true },
)

watch(
  [title, points, isViewingOwnGraph],
  () => {
    saveCachedGraph()
  },
  { deep: true },
)

onMounted(async () => {
  await refreshGraphs()
})
</script>

<template>
  <div class="page">
    <Toast />
    <nav class="top-nav">
      <RouterLink class="nav-link" :to="{ name: 'home' }">Главная</RouterLink>
      <RouterLink class="nav-link" :to="{ name: 'graph' }">Мой график</RouterLink>
    </nav>
    <GraphHero
      :current-user-id="currentUserId"
      :active-user-id="activeUserId"
      :is-viewing-own-graph="isViewingOwnGraph"
    />

    <main class="layout">
      <section class="chart-area">
        <GraphChartCard
          ref="chartCardRef"
          v-model:title="title"
          :points-count="sortedPoints.length"
          :chart-data="chartData"
          :chart-options="chartOptions"
        />

        <PointEditor
          :points="points"
          @add-point="addPoint"
          @update-point="updatePoint"
          @remove-point="removePoint"
          @invalid-add="handleInvalidAdd"
        />
      </section>

      <SavedGraphsPanel
        :saved-graphs="savedGraphs"
        :is-loading="isLoading"
        :is-saving="isSaving"
        :active-user-id="activeUserId"
        :current-user-id="currentUserId"
        :share-graph-id="shareGraphId"
        :publish-label="publishLabel"
        :can-unpublish="canUnpublish"
        @publish="publishGraph"
        @unpublish="unpublishGraph"
        @export="exportChart"
        @open="navigateToGraph"
      />
    </main>
  </div>
</template>

<style scoped>
.page {
  padding: 32px clamp(16px, 4vw, 48px) 48px;
}

.top-nav {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.nav-link {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 999px;
  padding: 8px 14px;
  font-size: 0.9rem;
  color: var(--app-ink);
  transition: background 0.2s ease, border 0.2s ease;
}

.nav-link:hover {
  background: #efe9df;
  border-color: #d6d0c6;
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

@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>

