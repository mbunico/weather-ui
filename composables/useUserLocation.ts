import { ref } from 'vue'

const userCity = ref<string | null>(null)
const loadingGeo = ref(false)
const geoError = ref<string | null>(null)

let initialized = false

export function useUserLocation() {
  const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

  async function detectLocation(onCityDetected?: (city: string) => void) {
    // prevent multiple executions
    if (initialized) return
    initialized = true

    // cached city (same session)
    const cachedCity = sessionStorage.getItem('user_city')
    if (cachedCity) {
      userCity.value = cachedCity
      onCityDetected?.(cachedCity)
      return
    }

    if (!navigator.geolocation) {
      geoError.value = 'Geolocation not supported.'
      await fallbackToIP(onCityDetected)
      return
    }

    loadingGeo.value = true

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords

          const res = await fetch(
            `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
          )

          if (!res.ok) throw new Error()

          const data = await res.json()
          const city = data?.[0]?.name

          if (!city) throw new Error()

          userCity.value = city
          sessionStorage.setItem('user_city', city)

          onCityDetected?.(city)
        } catch {
          geoError.value = 'Could not determine city.'
          await fallbackToIP(onCityDetected)
        } finally {
          loadingGeo.value = false
        }
      },
      async (err) => {
        loadingGeo.value = false

        geoError.value =
          err.code === err.PERMISSION_DENIED
            ? 'Location denied. Using approximate location.'
            : 'Location error.'

        await fallbackToIP(onCityDetected)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    )
  }

  async function fallbackToIP(onCityDetected?: (city: string) => void) {
    try {
      const res = await fetch('https://ipapi.co/json/')
      const data = await res.json()

      if (data?.city) {
        userCity.value = data.city
        sessionStorage.setItem('user_city', data.city)
        onCityDetected?.(data.city)
      } else {
        geoError.value = 'Unable to detect location.'
      }
    } catch {
      geoError.value = 'Unable to detect location.'
    }
  }

  return {
    userCity,
    loadingGeo,
    geoError,
    detectLocation
  }
}
