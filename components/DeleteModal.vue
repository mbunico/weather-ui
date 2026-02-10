<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-content">
      <h3>Confirm Deletion</h3>
      <div class="modal-actions">
        <button @click="cancel">Cancel</button>
        <button @click="confirm">Delete</button>
      </div>
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(['confirm','cancel'])
const confirm = () => emit('confirm')
const cancel = () => emit('cancel')
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center;}
.modal-content { background:white; padding:2rem; border-radius:8px; }
.modal-actions { display:flex; justify-content:space-between; margin-top:1rem;}
</style>
