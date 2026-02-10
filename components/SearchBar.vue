<template>
  <div class="">
    <form @submit.prevent="handleSubmit" class="search-form">
      <div class="input-wrapper">
        <button
          type="submit"
          class="search-icon-btn"
          :disabled="loading || !city.trim()"
          aria-label="Search"
        >
          <span v-if="!loading" class="search-icon">🔍</span>
          <span v-else class="loader"></span>
        </button>

        <input
          v-model="city"
          type="text"
          placeholder="Enter city name..."
          class="search-input"
          :disabled="loading"
          @focus="showSuggestions = true"
          @blur="hideSuggestions"
          @keydown.enter.prevent="handleSubmit"
        />

        <!-- Suggestions Dropdown -->
        <div
          v-if="showSuggestions && suggestions.length"
          class="suggestions"
        >
          <div
            v-for="item in suggestions"
            :key="item.lat"
            class="suggestion-item"
            @click="selectSuggestion(item.name)"
          >
            {{ item.name }}, {{ item.country }}
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
const props = defineProps({
  loading: Boolean
});

const emit = defineEmits(['search', 'input']);

const city = ref('');
const suggestions = ref([]);
const showSuggestions = ref(false);

const API_KEY = "250c1f102adcb5835181a14309be81dd";
const GEO_URL = "http://api.openweathermap.org/geo/1.0/direct";

let debounceTimeout = null;

/* --- Fetch suggestions (debounced) --- */
watch(city, (value) => {
  clearTimeout(debounceTimeout);

  if (!value) {
    suggestions.value = [];
    return;
  }

  debounceTimeout = setTimeout(async () => {
    try {
      const res = await $fetch(GEO_URL, {
        params: { q: value, limit: 5, appid: API_KEY }
      });
      suggestions.value = res;
    } catch (e) {
      console.error(e);
    }
  }, 400);
});

watch(city, (newValue) => {
  emit('input', newValue) // emit current value on every change
})

/* --- Hide suggestions with delay to allow click --- */
const hideSuggestions = () => {
  setTimeout(() => {
    showSuggestions.value = false;
  }, 200);
};

/* --- Submit search (manual) --- */
const handleSubmit = () => {
  if (city.value.trim()) {
    showSuggestions.value = false;
    // Pass true as second parameter to indicate manual search
    emit('search', city.value.trim(), true);
  }
};

/* --- Click suggestion (manual) --- */
const selectSuggestion = (name) => {
  city.value = name;
  showSuggestions.value = false;
  // Pass true as second parameter to indicate manual search
  emit('search', name, true);
};
</script>

<style scoped>
.search-bar {
  margin-bottom: 2.5rem;
}

.search-form {
  max-width: 600px;
  margin: 0 auto;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  width: 100%;
  padding: 1rem 1rem 1rem 3.5rem; /* space for icon */
  font-family: 'IBM Plex Mono', monospace;
  font-size: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  color: #1a1a1a;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

.search-input::placeholder {
  color: #94a3b8;
}

.search-icon-btn {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #64748b;
  transition: color 0.2s ease;
  z-index: 2;
}

.search-icon-btn:hover:not(:disabled) {
  color: #3b82f6;
}

.search-icon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.search-icon {
  font-size: 1.25rem;
}

.loader {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(59, 130, 246, 0.3);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 8px;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  max-height: 240px;
  overflow-y: auto;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
  z-index: 20;
}

.suggestion-item {
  padding: 0.85rem 1.25rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: #1e293b;
}

.suggestion-item:hover {
  background: #f0f9ff;
}

@media (max-width: 640px) {
  .search-input {
    padding: 0.9rem 0.9rem 0.9rem 3.2rem;
    font-size: 0.95rem;
  }
}
</style>