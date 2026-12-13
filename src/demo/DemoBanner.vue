<template>
  <div class="demo-banner" role="status">
    <Info :size="18" class="demo-banner-icon" />
    <p class="demo-banner-text">
      <strong>Versión demo.</strong>
      Todos los datos son ficticios y se guardan solo en tu navegador.
    </p>
    <button type="button" class="demo-banner-btn" @click="isConfirmOpen = true">
      <RotateCcw :size="16" />
      Restablecer datos
    </button>
  </div>

  <Dialog v-model:isOpen="isConfirmOpen" title="Restablecer datos">
    <p class="confirm-text">
      Se borrarán los cambios que hiciste y se cargarán otra vez los datos de ejemplo. ¿Quieres continuar?
    </p>
    <div class="confirm-actions">
      <Button type="button" variant="secondary" @click="isConfirmOpen = false">Cancelar</Button>
      <Button type="button" variant="danger" @click="confirmReset">Sí, restablecer</Button>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Info, RotateCcw } from 'lucide-vue-next'
import Dialog from '@/core/ui/Dialog.vue'
import Button from '@/core/ui/Button.vue'
import { resetDemo } from './storage'

const isConfirmOpen = ref(false)

const confirmReset = () => {
  resetDemo()
  isConfirmOpen.value = false
}
</script>

<style scoped>
.demo-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  margin-bottom: 24px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(245, 158, 11, 0.45);
  background-color: rgba(245, 158, 11, 0.12);
  color: var(--text-main);
  font-size: 14px;
}

.demo-banner-icon {
  color: var(--warning);
  flex-shrink: 0;
}

.demo-banner-text {
  flex: 1;
  min-width: 200px;
}

.demo-banner-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-white);
  color: var(--text-main);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.demo-banner-btn:hover {
  border-color: var(--warning);
  color: var(--warning);
}

.confirm-text {
  color: var(--text-main);
  margin-bottom: 24px;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
