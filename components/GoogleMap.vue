<template>
  <div class="google-map-container" :style="{ height: effectiveHeight + 'px' }">
    <!-- Placeholder / skeleton while loading or no coords -->
    <div
      v-if="!shouldLoad || !lat || !lon"
      class="placeholder"
      :style="{ height: effectiveHeight + 'px' }"
    >
      <div v-if="!lat || !lon" class="text-gray-500 text-sm text-center py-8">
        No location available for {{ city || 'this place' }}
      </div>
      <div v-else class="flex items-center justify-center h-full">
        <div class="animate-pulse bg-gray-200 rounded w-10 h-10"></div>
        <span class="ml-3 text-gray-500">Loading map...</span>
      </div>
    </div>

    <!-- The actual map iframe – only rendered when in view & coords exist -->
    <iframe
      v-if="shouldLoad && lat && lon"
      ref="mapIframe"
      :src="mapUrl"
      width="100%"
      :height="effectiveHeight"
      style="border:0;"
      allowfullscreen
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      :title="`Map of ${city || 'location'} at ${lat.toFixed(5)}, ${lon.toFixed(5)}`"
      class="transition-opacity duration-500"
      :class="{ 'opacity-0': loading }"
      @load="onIframeLoad"
    ></iframe>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  lat:      { type: Number, default: null },
  lon:      { type: Number, default: null },
  city:     { type: String, default: '' },
  height:   { type: [Number, String], default: 350 },     // px or number
  zoom:     { type: Number, default: 13 },               // 1–20
  mapType:  { type: String, default: 'm' },              // m = roadmap, k = satellite
  loading:  { type: Boolean, default: false }            // optional external control
})

const effectiveHeight = computed(() =>
  typeof props.height === 'number' ? props.height : 350
)

const shouldLoad = ref(false)
const iframeLoaded = ref(false)

const mapUrl = computed(() => {
  if (!props.lat || !props.lon) return ''

  const q = `${props.lat},${props.lon}`
  const params = new URLSearchParams({
    q,
    z: props.zoom,
    t: props.mapType,          // map type (m=roadmap, k=satellite, h=hybrid)
    output: 'embed'
  })

  // Optional: add place label / better pin title
  // params.set('q', `loc:${props.lat},${props.lon}(${props.city || 'Here'})`)

  return `https://www.google.com/maps?${params.toString()}`
})

function onIframeLoad() {
  iframeLoaded.value = true
}

// Lazy-load only when component is near viewport
onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    shouldLoad.value = true // fallback
    return
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        shouldLoad.value = true
        observer.disconnect()
      }
    },
    { rootMargin: '200px 0px' } // start loading 200px before visible
  )

  const el = document.querySelector('.google-map-container') || document.body
  observer.observe(el)

  // Cleanup
  onUnmounted(() => observer.disconnect())
})

// Optional: re-compute if lat/lon/city changes
watch([() => props.lat, () => props.lon], () => {
  iframeLoaded.value = false
})
</script>

<style scoped>
.google-map-container {
  @apply w-full overflow-hidden rounded-lg shadow-sm bg-gray-50;
  position: relative;
}

.placeholder {
  @apply flex items-center justify-center bg-gray-100 text-gray-500;
}

iframe {
  display: block;
}
</style>