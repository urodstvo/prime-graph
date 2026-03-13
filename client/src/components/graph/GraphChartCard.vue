<script setup lang="ts">
import { computed, ref } from 'vue'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import Chart from 'primevue/chart'

const props = defineProps<{
  title: string
  pointsCount: number
  chartData: Record<string, unknown>
  chartOptions: Record<string, unknown>
}>()

const emit = defineEmits<{
  (event: 'update:title', value: string): void
}>()

const chartComponentRef = ref()

const localTitle = computed({
  get: () => props.title,
  set: (value) => emit('update:title', value),
})

defineExpose({
  getChart: () => chartComponentRef.value?.chart,
})
</script>

<template>
  <Card class="chart-card">
    <template #title>
      <div class="chart-title">
        <InputText v-model="localTitle" placeholder="Название графика" />
        <Tag :value="pointsCount + ' точек'" severity="info" />
      </div>
    </template>
    <template #content>
      <div class="chart-wrapper">
        <Chart ref="chartComponentRef" type="line" :data="chartData" :options="chartOptions" />
      </div>
    </template>
  </Card>
</template>

<style scoped>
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
  min-height: 420px;
  height: clamp(420px, 60vh, 620px);
}

.chart-wrapper :deep(.p-chart) {
  height: 100%;
}

.chart-wrapper :deep(canvas) {
  width: 100% !important;
  height: 100% !important;
}
</style>
