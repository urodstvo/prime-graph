<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import type { GraphPoint } from '@/lib/graphApi'

const props = defineProps<{
  points: GraphPoint[]
}>()

const emit = defineEmits<{
  (event: 'add-point', point: GraphPoint): void
  (event: 'update-point', payload: { index: number; point: GraphPoint }): void
  (event: 'remove-point', index: number): void
  (event: 'invalid-add'): void
}>()

const newPointX = ref<number | null>(null)
const newPointY = ref<number | null>(null)

const addPoint = () => {
  if (newPointX.value === null || newPointY.value === null) {
    emit('invalid-add')
    return
  }

  emit('add-point', { x: newPointX.value, y: newPointY.value })
  newPointX.value = null
  newPointY.value = null
}

const updatePointValue = (index: number, field: 'x' | 'y', value: number | null) => {
  if (value === null) return
  const base = props.points[index]
  if (!base) return
  emit('update-point', { index, point: { ...base, [field]: value } })
}
</script>

<template>
  <div class="form-card">
    <h3>Новые точки</h3>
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
      <div v-if="points.length === 0" class="empty">Пока нет точек</div>
      <div v-else class="table-wrap">
        <DataTable :value="points" size="small" stripedRows>
          <Column header="#">
            <template #body="{ index }">
              <span class="row-index">{{ index + 1 }}</span>
            </template>
          </Column>
          <Column header="X">
            <template #body="{ data, index }">
              <InputNumber
                :model-value="data.x"
                :step="1"
                :min="-999"
                :max="999"
                @update:model-value="(value) => updatePointValue(index, 'x', value)"
              />
            </template>
          </Column>
          <Column header="Y">
            <template #body="{ data, index }">
              <InputNumber
                :model-value="data.y"
                :step="1"
                :min="-999"
                :max="999"
                @update:model-value="(value) => updatePointValue(index, 'y', value)"
              />
            </template>
          </Column>
          <Column header="">
            <template #body="{ index }">
              <Button
                icon="pi pi-trash"
                severity="secondary"
                text
                rounded
                @click="emit('remove-point', index)"
                aria-label="Удалить точку"
              />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-card {
  border-radius: 18px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  padding: 18px 20px 22px;
}

.form-card h3 {
  margin: 0 0 14px;
  font-size: 1.1rem;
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

.table-wrap :deep(.p-datatable) {
  border: 1px solid var(--app-border);
  border-radius: 12px;
  overflow: hidden;
}

.table-wrap :deep(.p-inputnumber) {
  width: 100%;
}

.row-index {
  color: var(--app-muted);
  font-size: 0.85rem;
}

.empty {
  color: var(--app-muted);
  font-size: 0.9rem;
}
</style>
