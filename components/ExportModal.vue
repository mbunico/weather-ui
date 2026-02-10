<template>
  <div>
    <button
      @click="showModal = true"
      class="export-btn"
      :disabled="!hasRecords"
      :title="hasRecords ? 'Export data' : 'No data to export'"
    >
      <Icon name="material-symbols:download" class="text-sm" />
      <span>Export Data</span>
    </button>

    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title">
              <Icon name="material-symbols:download" class="text-2xl" />
              Export Weather Data
            </h2>
            <button @click="closeModal" class="close-btn" aria-label="Close">
              <Icon name="material-symbols:close" class="text-xl" />
            </button>
          </div>

          <div class="modal-body">
            <p class="modal-description">
              Choose a format to export all your saved weather locations and forecasts.
            </p>

            <div class="format-grid">
              <button
                @click="handleExport('json')"
                class="format-card"
                :disabled="loading"
              >
                <div class="format-icon json-icon">
                  <Icon name="vscode-icons:file-type-json" class="text-4xl" />
                </div>
                <div class="format-info">
                  <h3 class="format-name">JSON</h3>
                  <p class="format-desc">Structured data format</p>
                </div>
                <Icon name="material-symbols:arrow-forward" class="arrow-icon" />
              </button>

              <button
                @click="handleExport('csv')"
                class="format-card"
                :disabled="loading"
              >
                <div class="format-icon csv-icon">
                  <Icon name="vscode-icons:file-type-excel" class="text-4xl" />
                </div>
                <div class="format-info">
                  <h3 class="format-name">CSV</h3>
                  <p class="format-desc">Excel-compatible spreadsheet</p>
                </div>
                <Icon name="material-symbols:arrow-forward" class="arrow-icon" />
              </button>

              <button
                @click="handleExport('xml')"
                class="format-card"
                :disabled="loading"
              >
                <div class="format-icon xml-icon">
                  <Icon name="vscode-icons:file-type-xml" class="text-4xl" />
                </div>
                <div class="format-info">
                  <h3 class="format-name">XML</h3>
                  <p class="format-desc">Markup language format</p>
                </div>
                <Icon name="material-symbols:arrow-forward" class="arrow-icon" />
              </button>

              <button
                @click="handleExport('markdown')"
                class="format-card"
                :disabled="loading"
              >
                <div class="format-icon md-icon">
                  <Icon name="vscode-icons:file-type-markdown" class="text-4xl" />
                </div>
                <div class="format-info">
                  <h3 class="format-name">Markdown</h3>
                  <p class="format-desc">Readable text format</p>
                </div>
                <Icon name="material-symbols:arrow-forward" class="arrow-icon" />
              </button>

              <button
                @click="handleExport('pdf')"
                class="format-card"
                :disabled="loading"
              >
                <div class="format-icon pdf-icon">
                  <Icon name="vscode-icons:file-type-pdf2" class="text-4xl" />
                </div>
                <div class="format-info">
                  <h3 class="format-name">PDF</h3>
                  <p class="format-desc">Printable document</p>
                </div>
                <Icon name="material-symbols:arrow-forward" class="arrow-icon" />
              </button>
            </div>

            <div v-if="loading" class="loading-state">
              <div class="spinner"></div>
              <p>Preparing your export...</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  hasRecords: {
    type: Boolean,
    default: false
  }
})

const API_BASE = 'http://localhost:8000'
const toast = useToast()

const showModal = ref(false)
const loading = ref(false)

const closeModal = () => {
  if (!loading.value) {
    showModal.value = false
  }
}

const handleExport = async (format: string) => {
  loading.value = true

  try {
    const response = await fetch(`${API_BASE}/export/${format}`)

    if (!response.ok) {
      throw new Error('Export failed')
    }

    const blob = await response.blob()

    const contentDisposition =
      response.headers.get('Content-Disposition')

    let filename = `weather_export.${format}`

    if (contentDisposition) {
      const matches =
        /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition)

      if (matches && matches[1]) {
        filename = matches[1].replace(/['"]/g, '')
      }
    }

    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()

    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    closeModal()

  } catch (error) {
    toast.error({
      title: `Failed to export ${format.toUpperCase()}`,
      message: 'Something went wrong while exporting.'
    })
  } finally {
    loading.value = false
  }
}

</script>

<style scoped>
.export-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
}

.export-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.4);
}

.export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f1f5f9;
  color: #1a1a1a;
}

.modal-body {
  padding: 1.5rem;
}

.modal-description {
  color: #64748b;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
  line-height: 1.5;
}

.format-grid {
  display: grid;
  gap: 1rem;
}

.format-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  width: 100%;
}

.format-card:hover:not(:disabled) {
  border-color: #3b82f6;
  background: #f0f9ff;
  transform: translateX(4px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.format-card:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.format-icon {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.json-icon {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
}

.csv-icon {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
}

.xml-icon {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
}

.md-icon {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
}

.pdf-icon {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
}

.format-info {
  flex: 1;
}

.format-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 0.25rem 0;
}

.format-desc {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0;
}

.arrow-icon {
  flex-shrink: 0;
  color: #cbd5e1;
  transition: all 0.2s ease;
  font-size: 1.5rem;
}

.format-card:hover:not(:disabled) .arrow-icon {
  color: #3b82f6;
  transform: translateX(4px);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  text-align: center;
  color: #64748b;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: translateY(20px) scale(0.95);
}

@media (max-width: 640px) {
  .modal-content {
    border-radius: 16px 16px 0 0;
    max-height: 85vh;
  }

  .format-card {
    padding: 1rem;
  }

  .format-icon {
    width: 50px;
    height: 50px;
  }

  .export-btn {
    padding: 0.625rem 1rem;
    font-size: 0.85rem;
  }
}
</style>