<template>
  <div
    class="
      bg-white border border-gray-200 rounded-xl
      shadow-sm hover:shadow-md
      transition-all duration-300 overflow-hidden
      group
    "
    :class="{ 'shadow-xl ring-1 ring-blue-200 scale-[1.015]': isExpanded }"
  >
    <div class="p-5 flex items-start justify-between gap-4">
      <div class="flex-1 min-w-0">
        <h3 class="
          text-lg font-semibold text-gray-900 truncate
          group-hover:text-gray-950 transition-colors
        ">
          {{ record.city || record.name }}, {{ record.country || '—' }}
        </h3>

        <div class="flex items-center gap-3 mt-2">
          <img
            v-if="record.weather?.[0]?.icon"
            :src="`https://openweathermap.org/img/wn/${record.weather[0].icon}@2x.png`"
            alt="Weather icon"
            class="w-10 h-10"
          />

          <span class="text-2xl font-bold text-gray-900">
            {{ Math.round(record.main?.temp ?? record.temp) }}°C
          </span>

          <span class="
            text-xs font-medium px-2.5 py-1 rounded-full
            bg-gray-100 text-gray-600 capitalize whitespace-nowrap
          ">
            {{ record.weather?.[0]?.description || record.description || '—' }}
          </span>
        </div>

        <div v-if="!isExpanded" class="text-xs text-gray-500 mt-2 italic">
          Click eye to see full details
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          @click.stop="toggleExpand"
          class="
            size-9 rounded-lg flex items-center justify-center
            text-blue-600 hover:bg-blue-50 hover:text-blue-700
            transition-colors disabled:opacity-50
          "
          :disabled="loadingDetails"
          :title="isExpanded ? 'Collapse' : 'View details'"
        >
          <icon
            v-if="!loadingDetails"
            :name="isExpanded ? 'material-symbols:expand-less' : 'material-symbols:visibility'"
            class="text-xl"
          />
          <span v-else class="animate-spin text-xl">⟳</span>
        </button>

        <button
          @click.stop="$emit('delete', record.id)"
          class="
            size-9 rounded-lg flex items-center justify-center
            text-red-600 hover:bg-red-50 hover:text-red-700
            transition-colors
          "
          title="Delete"
        >
          <icon name="material-symbols:delete" class="text-xl" />
        </button>
      </div>
    </div>

    <Transition name="expand">
      <div v-if="isExpanded" class="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/40">
        <div v-if="loadingDetails" class="py-8 text-center text-gray-500">
          Loading detailed weather...
        </div>

        <div v-else class="space-y-6">
          <div class="flex items-center gap-4 pb-4 border-b border-gray-200">

            <div>
              <div class="text-sm text-gray-500 mt-1">
                Feels like {{ Math.round(details.main?.feels_like ?? details.feels_like) }}°C
              </div>
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 text-sm">
          <!-- Humidity -->
          <div>
            <div class="text-gray-500 text-xs uppercase tracking-wide">Humidity</div>
            <div class="font-semibold">
              {{ details.main?.humidity ?? details.humidity ?? '—' }}%
            </div>
          </div>

          <!-- Pressure -->
          <div>
            <div class="text-gray-500 text-xs uppercase tracking-wide">Pressure</div>
            <div class="font-semibold">
              {{ details.main?.pressure ?? details.pressure ?? '—' }} hPa
            </div>
          </div>

          <!-- Wind Speed -->
          <div>
            <div class="text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap">Wind Speed</div>
            <div class="font-semibold">
              {{ details.wind?.speed ?? details.wind_speed ?? '—' }} m/s
            </div>
          </div>

          <!-- Coordinates -->
          <div class="col-span-2 sm:col-span-3 lg:col-span-4">
            <div class="text-gray-500 text-xs uppercase tracking-wide">Coordinates</div>
            <div class="font-medium text-gray-700 text-xs">
              Lat: {{ details.coord?.lat?.toFixed(4) ?? details.lat?.toFixed(4) ?? '—' }}
              • Lon: {{ details.coord?.lon?.toFixed(4) ?? details.lon?.toFixed(4) ?? '—' }}
            </div>
          </div>

          <!-- Last Saved -->
          <div class="col-span-2 sm:col-span-3 lg:col-span-4">
            <div class="text-gray-500 text-xs uppercase tracking-wide">Last Saved</div>
            <div class="font-medium text-gray-700">
              {{ details.searched_at ? formatDate(details.searched_at) : '—' }}
            </div>
          </div>
        </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps({
  record: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['view', 'delete'])

const isExpanded = ref(false)
const details = ref({ ...props.record }) // start with record

function toggleExpand() {
  isExpanded.value = !isExpanded.value

  if (isExpanded.value) {
    // update details with the saved record data
    details.value = { ...props.record }
    emit('view', props.record.id) // optional if parent needs it
  }
}


function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    return d.toLocaleString('en-PH', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  } catch {
    return dateStr
  }
}
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-12px);
}

.expand-enter-to,
.expand-leave-from {
  max-height: 600px; /* should be enough */
  opacity: 1;
  transform: translateY(0);
}
</style>