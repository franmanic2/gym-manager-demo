<template>
  <div class="signature-container">
    <div class="signature-header">
      <label>Firma Digital (Conformidad)</label>
      <button type="button" class="clear-btn" @click="clear">Limpiar</button>
    </div>
    <div class="canvas-wrapper">
      <canvas 
        ref="canvasRef" 
        @mousedown="startDrawing" 
        @mousemove="draw" 
        @mouseup="stopDrawing" 
        @mouseleave="stopDrawing"
        @touchstart="startDrawingTouch"
        @touchmove="drawTouch"
        @touchend="stopDrawing"
        class="signature-canvas">
      </canvas>
    </div>
    <p class="help-text">Dibuja tu firma en el recuadro superior para aceptar tu registro.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let isDrawing = false
let ctx: CanvasRenderingContext2D | null = null

const resizeCanvas = () => {
  if (canvasRef.value) {
    const parent = canvasRef.value.parentElement
    if (parent) {
      canvasRef.value.width = parent.clientWidth
      canvasRef.value.height = 160 // Fixed height
      if (ctx) {
        ctx.strokeStyle = '#0F172A' // Dark blue/gray ink
        ctx.lineWidth = 2.5
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
      }
    }
  }
}

onMounted(() => {
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d')
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
})

const getCoordinates = (e: MouseEvent | TouchEvent) => {
  if (!canvasRef.value) return { x: 0, y: 0 }
  const rect = canvasRef.value.getBoundingClientRect()
  let clientX, clientY
  if ('touches' in e && (e as TouchEvent).touches.length > 0) {
    clientX = (e as TouchEvent).touches[0]?.clientX || 0
    clientY = (e as TouchEvent).touches[0]?.clientY || 0
  } else {
    clientX = (e as MouseEvent).clientX
    clientY = (e as MouseEvent).clientY
  }
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  }
}

const startDrawing = (e: MouseEvent) => {
  isDrawing = true
  draw(e)
}

const startDrawingTouch = (e: TouchEvent) => {
  e.preventDefault() // Prevents page scroll when dragging on canvas
  isDrawing = true
  drawTouch(e)
}

const draw = (e: MouseEvent) => {
  if (!isDrawing || !ctx) return
  const { x, y } = getCoordinates(e)
  ctx.lineTo(x, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, y)
}

const drawTouch = (e: TouchEvent) => {
  if (!isDrawing || !ctx) return
  e.preventDefault()
  const { x, y } = getCoordinates(e)
  ctx.lineTo(x, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, y)
}

const stopDrawing = () => {
  isDrawing = false
  if (ctx) ctx.beginPath()
  
  if (canvasRef.value) {
    // Check if empty by inspecting pixel data or just emit.
    // For simplicity, emit Base64 always on touchend/mouseup.
    emit('update:modelValue', canvasRef.value.toDataURL('image/png'))
  }
}

const clear = () => {
  if (canvasRef.value && ctx) {
    ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
    emit('update:modelValue', '')
  }
}
</script>

<style scoped>
.signature-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.signature-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.signature-header label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
}

.clear-btn {
  font-size: 12px;
  color: var(--danger);
  background: rgba(239, 68, 68, 0.1);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: var(--transition);
  border: none;
}
.clear-btn:hover {
  background: rgba(239, 68, 68, 0.2);
}

.canvas-wrapper {
  background-color: #FFFFFF; /* Hardcoded light background for ink contrast */
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
  height: 160px;
  cursor: crosshair;
  touch-action: none; /* Required so touch doesn't scroll the page */
}

.help-text {
  font-size: 13px;
  color: var(--text-muted);
  font-style: italic;
}
</style>
