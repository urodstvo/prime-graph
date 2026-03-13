<script setup lang="ts">
import { computed } from 'vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import type { GraphSummary } from '@/lib/graphApi'

const props = defineProps<{
  savedGraphs: GraphSummary[]
  isLoading: boolean
  isSaving: boolean
  activeUserId: string
  currentUserId: string
  shareGraphId: string
  publishLabel: string
  canUnpublish: boolean
}>()

const emit = defineEmits<{
  (event: 'publish'): void
  (event: 'export'): void
  (event: 'open', id: string): void
  (event: 'unpublish'): void
}>()

const fullLink = computed(() =>
  new URL(`${import.meta.env.BASE_URL}${props.shareGraphId}`, window.location.origin).toString(),
)

const copyLink = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}

const isMine = (graphId: string) => graphId === props.currentUserId || graphId.startsWith(`${props.currentUserId}::`)
</script>

<template>
  <aside class="side-panel">
    <Card class="side-card">
      <template #title>Сохраненные графики</template>
      <template #content>
        <div class="side-actions">
          <Button :label="publishLabel" icon="pi pi-cloud-upload" :loading="isSaving" @click="emit('publish')" />
          <Button
            v-if="canUnpublish"
            label="Снять с публикации"
            icon="pi pi-eye-slash"
            severity="secondary"
            :loading="isSaving"
            @click="emit('unpublish')"
          />
          <Button label="Экспорт PNG" icon="pi pi-image" severity="secondary" @click="emit('export')" />
        </div>

        <div class="share-row">
          <span>Ссылка для открытия:</span>
          <div class="share-actions">
            <InputText class="share-input" :model-value="fullLink" readonly />
            <Button
              label="Скопировать"
              icon="pi pi-copy"
              severity="secondary"
              @click="copyLink(fullLink)"
            />
          </div>
        </div>

        <div class="list">
          <div v-if="isLoading" class="empty">Загрузка...</div>
          <div v-else-if="savedGraphs.length === 0" class="empty">Пока нет сохраненных графиков</div>
          <button
            v-for="graph in savedGraphs"
            :key="graph.id"
            class="list-item"
            type="button"
            @click="emit('open', graph.id)"
          >
            <div>
              <strong>{{ graph.title || 'Без названия' }}</strong>
              <small>{{ new Date(graph.updatedAt).toLocaleString() }}</small>
            </div>
            <span class="pill" :class="{ active: graph.id === activeUserId }">
              {{ isMine(graph.id) ? 'мой' : 'общий' }}
            </span>
          </button>
        </div>
      </template>
    </Card>
  </aside>
</template>

<style scoped>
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
  display: grid;
  gap: 10px;
  background: #efe9df;
  border-radius: 14px;
  padding: 10px 12px;
  margin-bottom: 16px;
  font-size: 0.85rem;
  color: var(--app-ink);
}

.share-row span {
  color: var(--app-ink);
  font-weight: 500;
}

.share-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
}

.share-input :deep(.p-inputtext) {
  width: 100%;
  background: #fffaf3;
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
  color: var(--app-ink);
}

.list-item strong {
  color: var(--app-ink);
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
  .side-panel {
    position: static;
  }
}
</style>
