<template>
  <div class="weather-card">
    <div class="location">
      <h2 class="animate-fade-in">{{ data.name }}, {{ data.sys.country }}</h2>
    </div>

    <div class="current-main">
      <div class="icon-temp">
        <img
          v-if="data.weather?.[0]?.icon"
          :src="`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`"
          class="weather-icon animate-bounce-in animate-float"
          :alt="data.weather[0].description"
        />
        <span v-else class="emoji-icon animate-bounce-in animate-float">{{ weatherEmoji }}</span>

        <div class="temperature animate-scale-in">
          {{ Math.round(data.main.temp) }}°C
        </div>
      </div>

      <div class="feels-like animate-fade-in-delay-1">
        Feels like {{ Math.round(data.main.feels_like) }}°C
      </div>

      <div class="description animate-fade-in-delay-2">
        {{ data.weather?.[0]?.description || '—' }}
      </div>
    </div>

    <div class="details-grid">
      <div class="detail-item animate-slide-up-1">
        <span class="label">Humidity</span>
        <span class="value">{{ data.main.humidity }}%</span>
      </div>
      <div class="detail-item animate-slide-up-2">
        <span class="label">Pressure</span>
        <span class="value">{{ data.main.pressure }} hPa</span>
      </div>
      <div class="detail-item animate-slide-up-3">
        <span class="label">Wind</span>
        <span class="value">{{ data.wind.speed }} m/s</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ data: { type: Object, required: true } })

const weatherEmoji = computed(() => {
  const code = data.value?.weather?.[0]?.id || 800
  if (code >= 200 && code < 300) return '⛈️'
  if (code >= 300 && code < 400) return '🌧️'
  if (code >= 500 && code < 600) return '🌧️'
  if (code >= 600 && code < 700) return '❄️'
  if (code >= 700 && code < 800) return '🌫️'
  if (code === 800) return '☀️'
  if (code >= 801 && code <= 804) return '☁️'
  return '🌤️'
})
</script>

<style scoped>
.weather-card {
  background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
  border-radius: 20px;
  padding: 1.8rem 1.6rem;
  box-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.12);
  color: #1e293b;
  width: 100%;
  max-width: 380px;
  margin: 0 auto;
}

.location h2 {
  font-size: 1.5rem;
  margin: 0 0 1.2rem;
  text-align: center;
  font-weight: 600;
}

.current-main {
  text-align: center;
}

.icon-temp {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  margin-bottom: 0.6rem;
}

.weather-icon {
  width: 100px;
  height: 100px;
}

.emoji-icon {
  font-size: 5.5rem;
  line-height: 1;
}

.temperature {
  font-size: 4.2rem;
  font-weight: 700;
  line-height: 0.9;
}

.feels-like {
  font-size: 1.1rem;
  color: #334155;
  margin: 0.3rem 0 0.7rem;
}

.description {
  font-size: 1.2rem;
  text-transform: capitalize;
  margin-bottom: 1.4rem;
  font-weight: 500;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.9rem;
  background: rgba(255, 255, 255, 0.6);
  padding: 1rem;
  border-radius: 12px;
}

.detail-item {
  text-align: center;
}

.label {
  display: block;
  font-size: 0.78rem;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.value {
  font-size: 1.1rem;
  font-weight: 600;
}

/* Animations */
@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes bounce-in {
  0% {
    opacity: 0;
    transform: scale(0.3) rotate(-15deg);
  }
  50% {
    transform: scale(1.1) rotate(10deg);
  }
  70% {
    transform: scale(0.9) rotate(-5deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  25% {
    transform: translateY(-8px) rotate(2deg);
  }
  50% {
    transform: translateY(-12px) rotate(-2deg);
  }
  75% {
    transform: translateY(-8px) rotate(1deg);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.3));
  }
  50% {
    filter: drop-shadow(0 0 15px rgba(59, 130, 246, 0.6));
  }
}

@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(1.25rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}

.animate-bounce-in {
  animation: bounce-in 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.animate-float {
  animation: float 3s ease-in-out infinite, pulse-glow 2s ease-in-out infinite;
  animation-delay: 0.8s, 1s;
}

.animate-scale-in {
  animation: scale-in 0.6s ease-out 0.2s both;
}

.animate-fade-in-delay-1 {
  animation: fade-in 0.6s ease-out 0.4s both;
}

.animate-fade-in-delay-2 {
  animation: fade-in 0.6s ease-out 0.6s both;
}

.animate-slide-up-1 {
  animation: slide-up 0.5s ease-out 0.7s both;
}

.animate-slide-up-2 {
  animation: slide-up 0.5s ease-out 0.8s both;
}

.animate-slide-up-3 {
  animation: slide-up 0.5s ease-out 0.9s both;
}

@media (max-width: 480px) {
  .weather-card {
    padding: 1.4rem 1.2rem;
    max-width: 340px;
  }

  .temperature {
    font-size: 3.8rem;
  }

  .weather-icon {
    width: 90px;
    height: 90px;
  }

  .emoji-icon {
    font-size: 5rem;
  }
}
</style>