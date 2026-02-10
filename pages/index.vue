<template>
  <div class="min-h-screen bg-gray-50/50 flex flex-col items-center px-5 py-10 md:py-16 overflow-hidden">
    <div class="animated-bg absolute inset-0 -z-10"></div>

    <!-- Semi-transparent overlay to improve readability -->
    <div class="absolute inset-0 bg-gray-50/70 -z-10"></div>
    <AppHeader />

    <div class="w-full max-w-md mt-8 md:mt-12">
      <SearchBar @search="handleSearch" :loading="loading" @input="onSearchInput"/>
    </div>

    <div class="min-h-[1.5rem] text-sm">
      <div v-if="loading" class="text-gray-400 animate-pulse">
        Loading…
      </div>
      <div v-if="errorMessage" class="text-red-500/90 italic">
        {{ errorMessage }}
      </div>
    </div>

    <div v-if="weatherData" class="w-full max-w-5xl mt-8 flex flex-col lg:flex-row gap-8 items-start">
      <div class="w-full lg:w-[400px] flex-shrink-0 animate-slide-in-left">
        <WeatherCard :data="weatherData" class="w-full shadow-sm" />
      </div>

      <div class="flex-1 w-full animate-slide-up">
        <ForecastList
          v-if="weatherData.forecast?.length"
          :forecast="weatherData.forecast"
        />
      </div>
    </div>
    <div class="w-full max-w-5xl mt-8 flex flex-col lg:flex-row gap-8 items-start">
      <div class="flex-1 w-full animate-slide-up">
        <YoutubeRelated :city="weatherData?.name" />
      </div>
      <div class="w-full lg:w-[400px] flex-shrink-0 animate-slide-in-left">
        <GoogleMap :lat="weatherData?.coord?.lat" :lon="weatherData?.coord?.lon" :city="weatherData?.name" />
      </div>
    </div>

    <div v-if="savedRecords.length" class="mt-16 w-full max-w-2xl">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-sm uppercase tracking-wider text-gray-500 font-medium">
          Saved locations
        </h2>
        <ExportModal :hasRecords="savedRecords.length > 0" />
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <RecordCard
          v-for="r in savedRecords"
          :key="r.id"
          :record="r"
          @view="handleView"
          @delete="showDeleteModal(r.id)"
          class="bg-white/70 backdrop-blur-sm border border-gray-200/60 rounded-xl shadow-sm hover:shadow transition-shadow"
        />
      </div>
    </div>

    <DeleteModal
      v-if="deleteId"
      @confirm="handleDelete"
      @cancel="deleteId = null"
    />
  </div>
</template>

<script setup lang="ts">

const API_BASE = 'http://localhost:8000'
const toast = useToast()

const weatherData = ref(null)
const savedRecords = ref([])
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const deleteId = ref<number | null>(null)
const isGeoLocationSearch = ref(false) // Track if current search is from geolocation

const { detectLocation } = useUserLocation()

onMounted(() => {
  detectLocation((city) => {
    isGeoLocationSearch.value = true // Mark this as geolocation search
    handleSearch(city)
  })
})

onMounted(fetchRecords)

function onSearchInput(value: string) {
  if (!value?.trim()) {
    errorMessage.value = null
    weatherData.value = null
  }
}

async function handleSearch(city: string, isManualSearch = false) {
  errorMessage.value = null

  if (!city?.trim()) {
    errorMessage.value = 'Please enter a city name'
    return
  }

  loading.value = true
  errorMessage.value = null
  weatherData.value = null

  try {
    const res = await fetch(`${API_BASE}/weather/${encodeURIComponent(city.trim())}`)

    if (!res.ok) {
      errorMessage.value = res.status === 404
        ? 'City not found'
        : 'Something went wrong. Try again later.'
      return
    }

    weatherData.value = await res.json()

    // Only auto-save if it's a manual search (not from geolocation)
    if (isManualSearch || !isGeoLocationSearch.value) {
      await autoSaveRecord(weatherData.value)
    }

    // Reset geolocation flag after first search
    if (isGeoLocationSearch.value) {
      isGeoLocationSearch.value = false
    }

    await fetchRecords()
  } catch {
    errorMessage.value = 'Connection error'
  } finally {
    loading.value = false
  }
}

async function autoSaveRecord(data: any) {
  if (!data || !data.name) return

  try {
    const savePayload = {
      city: data.name,
      country: data.sys?.country || '',
      lat: data.coord?.lat || 0,
      lon: data.coord?.lon || 0,
      temp: data.main?.temp || 0,
      feels_like: data.main?.feels_like || 0,
      description: data.weather?.[0]?.description || '',
      humidity: data.main?.humidity || 0,
      pressure: data.main?.pressure || 0,
      wind_speed: data.wind?.speed || 0,
      icon: data.weather?.[0]?.icon || '',
      forecast: data.forecast || [] // Include forecast data
    }

    await fetch(`${API_BASE}/records/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savePayload)
    })

    // Silently save - no need to show success message
  } catch (err) {
    console.error('Auto-save failed:', err)
    // Silent fail - don't disturb user experience
  }
}

async function fetchRecords() {
  try {
    const res = await fetch(`${API_BASE}/records`)
    if (res.ok) savedRecords.value = await res.json()
  } catch {
    // silent fail – don't disturb user
  }
}

async function handleView(id: number) {
  try {
    const res = await fetch(`${API_BASE}/records/${id}`)
    if (!res.ok) throw new Error()

    const data = await res.json()

    // Use the stored forecast data
    weatherData.value = {
      ...data,
      forecast: data.forecast || []
    }
  } catch {
    errorMessage.value = 'Could not load this location'
  }
}

function showDeleteModal(id: number) {
  deleteId.value = id
}

async function handleDelete() {
  if (deleteId.value === null) return

  try {
    const res = await fetch(`${API_BASE}/records/${deleteId.value}`, {
      method: 'DELETE'
    })

    if (!res.ok) {
      throw new Error('Delete failed')
    }

    // Show success toast with custom styling
    toast.success('Location deleted successfully', {
      timeout: 3000,
      icon: '✅',
      hideProgressBar: false
    })

    deleteId.value = null
    await fetchRecords()
  } catch (err) {
    console.error('Delete error:', err)

    // Show error toast
    toast.error('Failed to delete location', {
      timeout: 3000,
      icon: '❌'
    })

    deleteId.value = null
  }
}
</script>

<style scoped>
@keyframes slide-in-left {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(3rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-in-left {
  animation: slide-in-left 0.7s ease-out;
}

.animate-slide-up {
  animation: slide-up 0.7s ease-out 0.3s both;
}
</style>