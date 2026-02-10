<template>
  <div class="youtube-video-picker">
    <div v-if="selectedVideo" class="selected-video mb-6">
      <div class="aspect-video w-full max-w-4xl mx-auto bg-black rounded-lg overflow-hidden shadow-xl">
        <iframe
          :src="`https://www.youtube.com/embed/${selectedVideo.id.videoId}`"
          title="YouTube video player"
          frameborder="0"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          class="w-full h-full"
        ></iframe>
      </div>

      <div class="mt-3 text-center md:text-left">
        <h3 class="font-semibold text-lg">{{ selectedVideo.snippet.title }}</h3>
        <p class="text-sm text-gray-500">
          {{ selectedVideo.snippet.channelTitle }} • {{ formatDate(selectedVideo.snippet.publishedAt) }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
      <div
        v-for="video in videos"
        :key="video.id.videoId"
        class="video-thumb group cursor-pointer"
        :class="{
          'ring-2 ring-blue-500 rounded-lg': selectedVideo?.id.videoId === video.id.videoId,
          'opacity-60 hover:opacity-100': selectedVideo && selectedVideo.id.videoId !== video.id.videoId
        }"
        @click="selectVideo(video)"
      >
        <div class="aspect-video bg-gray-900 rounded-md overflow-hidden relative">
          <img
            :src="video.snippet.thumbnails.medium.url"
            :alt="video.snippet.title"
            class="w-full h-full object-cover transition-transform group-hover:scale-105"
            loading="lazy"
          />
          <div class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
            <svg class="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>
        <p class="mt-2 text-xs md:text-sm line-clamp-2 font-medium">
          {{ video.snippet.title }}
        </p>
      </div>
    </div>

    <div v-if="!videos.length" class="text-gray-400 text-sm py-8 text-center">
      Loading related videos for {{ city || '...' }}...
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  city: String
})

const videos = ref([])
const selectedVideo = ref(null)

watch(
  () => props.city,
  async (newCity) => {
    if (!newCity) {
      videos.value = []
      selectedVideo.value = null
      return
    }

    try {
      const res = await useYoutube(newCity)
      videos.value = res.items?.slice(0, 6) || []

      // Auto-select first video (or could be most relevant / latest)
      if (videos.value.length > 0) {
        selectedVideo.value = videos.value[0]
      }
    } catch (err) {
      console.error('YouTube fetch failed:', err)
      videos.value = []
    }
  },
  { immediate: true }
)

function selectVideo(video) {
  selectedVideo.value = video
}

function formatDate(isoDate) {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped>
.youtube-video-picker {
  @apply w-full;
}

.video-thumb {
  @apply transition-all duration-200 hover:shadow-md;
}

.video-thumb img {
  @apply transition-transform duration-300;
}
</style>