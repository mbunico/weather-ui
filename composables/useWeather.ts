export const useWeather = () => {
  const config = useRuntimeConfig()
  const base = config.public.API_BASE
  const getWeather = async (city: string) => {
    return await $fetch(`${base}/weather/${city}`)
  }

  return { getWeather }
}
