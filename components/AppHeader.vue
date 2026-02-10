<template>
  <header class="text-center mt-4">
    <h1 class="title">FiveCast</h1>
    <p class="subtitle">Your next 5 days, simplified.</p>
  </header>
</template>

<style scoped>
.title {
  font-family: 'Playfair Display', serif;
  font-size: 4rem;
  font-weight: 400;
  letter-spacing: -0.02em;
  margin: 0;
  color: #1a1a1a;
}

.subtitle {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #64748b;
  margin-top: 0.5rem;
}

@media (max-width: 640px) {
  .title {
    font-size: 3rem;
  }
}
</style>