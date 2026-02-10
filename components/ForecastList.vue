<template>
  <div class="mt-10">
    <h3 class="
      text-lg md:text-xl
      font-medium text-gray-700
      mb-5 md:mb-6
      tracking-wide uppercase text-center
    ">
      5-Day Forecast
    </h3>

    <TransitionGroup
      name="forecast"
      tag="div"
      class="
        grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5
        gap-4 md:gap-6
      "
    >
      <div
        v-for="day in forecast"
        :key="day.day"
        class="
          bg-white/70 backdrop-blur-sm
          border border-gray-200/60
          rounded-xl
          p-4 md:p-5
          text-center
          shadow-sm hover:shadow-md
          transition-all duration-300
          transform hover:scale-105 hover:bg-white/90
        "
      >
        <div class="text-sm font-semibold text-gray-800 mb-2 text-center">
          {{ day.day }}
        </div>

        <img
          v-if="day.icon"
          :src="`https://openweathermap.org/img/wn/${day.icon}@2x.png`"
          :alt="day.description"
          class="mx-auto w-14 h-14 md:w-16 md:h-16 object-contain"
          loading="lazy"
        />

        <div class="mt-3 flex items-center justify-center gap-1.5 text-lg font-medium">
          <span class="text-blue-700">{{ Math.round(day.temp_min) }}°</span>
          <span class="text-gray-400">–</span>
          <span class="text-red-600">{{ Math.round(day.temp_max) }}°</span>
        </div>

        <div class="
          mt-2 text-xs md:text-sm
          text-gray-600
          capitalize leading-tight
        ">
          {{ day.description }}
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  forecast: Array<{
    day: string
    temp_min: number
    temp_max: number
    description: string
    icon: string
  }>
}>()
</script>

<style scoped>
/* Animation classes for TransitionGroup */
.forecast-enter-active,
.forecast-leave-active {
  transition: all 0.5s ease;
}

.forecast-enter-from,
.forecast-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.forecast-enter-to,
.forecast-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Stagger animation for each card */
.forecast-enter-active:nth-child(1) { transition-delay: 0.1s; }
.forecast-enter-active:nth-child(2) { transition-delay: 0.2s; }
.forecast-enter-active:nth-child(3) { transition-delay: 0.3s; }
.forecast-enter-active:nth-child(4) { transition-delay: 0.4s; }
.forecast-enter-active:nth-child(5) { transition-delay: 0.5s; }
</style>