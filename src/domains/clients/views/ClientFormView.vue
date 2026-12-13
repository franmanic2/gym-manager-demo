<template>
  <div class="client-form-view">
    <header class="page-header">
      <h1 class="page-title">Registrar Cliente</h1>
      <p class="page-subtitle">Añade un nuevo miembro al gimnasio.</p>
    </header>

    <Card class="form-card">
      <form @submit.prevent="saveClient" class="client-form">
        <!-- Nombres y Apellidos -->
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="nombres">Nombres</label>
            <input type="text" id="nombres" v-model="form.nombres" placeholder="Ej. Juan Carlos" required class="form-input" />
          </div>
          <div class="form-group">
            <label for="apellidos">Apellidos</label>
            <input type="text" id="apellidos" v-model="form.apellidos" placeholder="Ej. Pérez Gómez" required class="form-input" />
          </div>
        </div>

        <!-- Celular y Fiado -->
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="celular">Celular</label>
            <input type="tel" id="celular" v-model="form.celular" placeholder="Ej. 987654321" class="form-input" />
          </div>
          <div class="form-group">
            <label>Estado del pago</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" :value="false" v-model="form.esFiado" />
                <span class="radio-custom"></span>
                Pagado
              </label>
              <label class="radio-label">
                <input type="radio" :value="true" v-model="form.esFiado" />
                <span class="radio-custom"></span>
                Fiado
              </label>
            </div>
          </div>
        </div>

        <!-- Precio y Mes -->
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="precio">Precio (Editable 💰)</label>
            <div class="input-with-icon">
              <span class="currency-symbol">S/.</span>
              <input type="number" id="precio" v-model="form.precio" placeholder="0.00" required min="0" step="0.01" class="form-input pl-36"/>
            </div>
          </div>
          <div class="form-group">
            <label for="mes">Mes en el que se encuentra</label>
            <select id="mes" v-model.number="mesActual" class="form-input">
              <option v-for="(label, idx) in mesOptions" :key="idx" :value="idx + 1">{{ label }}</option>
            </select>
          </div>
        </div>

        <!-- Fecha de Ingreso -->
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="fecha">Fecha de Ingreso</label>
            <input type="date" id="fecha" v-model="form.fechaIngreso" required class="form-input" />
          </div>
        </div>

        <!-- Peso y Duración -->
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="peso">Peso (kg) <span v-if="form.tipoAsesoramiento === 'sin_trainer'" class="text-xs text-muted">(bloqueado, sin trainer)</span></label>
            <div class="input-with-icon">
              <input type="number" id="peso" v-model="form.peso" placeholder="70.5" :required="form.tipoAsesoramiento === 'con_trainer'" :disabled="form.tipoAsesoramiento === 'sin_trainer'" min="0" step="0.1" class="form-input pr-32"/>
              <span class="unit-symbol">kg</span>
            </div>
          </div>
          <div class="form-group">
            <label for="duracionMeses">Meses Pagados</label>
            <input type="number" id="duracionMeses" v-model="form.duracionMeses" placeholder="1" required min="1" step="1" class="form-input" />
          </div>
        </div>

        <div class="form-row two-cols">
          <!-- Tipo Suscripción -->
          <div class="form-group">
            <label>Tipo de suscripción</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="diaria" v-model="form.tipoSuscripcion" />
                <span class="radio-custom"></span>
                Diaria
              </label>
              <label class="radio-label">
                <input type="radio" value="interdiaria" v-model="form.tipoSuscripcion" />
                <span class="radio-custom"></span>
                Interdiaria
              </label>
            </div>
          </div>

          <!-- Tipo Asesoramiento -->
          <div class="form-group">
            <label>Tipo de asesoramiento</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="con_trainer" v-model="form.tipoAsesoramiento" />
                <span class="radio-custom"></span>
                Con Trainer
              </label>
              <label class="radio-label">
                <input type="radio" value="sin_trainer" v-model="form.tipoAsesoramiento" />
                <span class="radio-custom"></span>
                Sin Trainer
              </label>
            </div>
          </div>
        </div>

        <div class="form-row">
          <SignaturePad v-model="form.firmaDigital" />
        </div>

        <div class="form-actions">
          <Button type="button" variant="secondary" @click="cancel">
            <template #icon-left><X :size="18"/></template>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            <template #icon-left><Check :size="18"/></template>
            Guardar Cliente
          </Button>
        </div>
      </form>
    </Card>

    <Dialog v-model:isOpen="alertState.isOpen" :title="alertState.title">
      <div style="padding-bottom: 24px; color: var(--text-main); font-size: 15px;">
        {{ alertState.message }}
      </div>
      <div class="form-actions" style="margin-top: 0; padding-top: 0; border-top: none;">
         <Button type="button" variant="primary" @click="handleAlertClose">
           Aceptar
         </Button>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Check, X } from 'lucide-vue-next'
import Card from '@/core/ui/Card.vue'
import Button from '@/core/ui/Button.vue'
import Dialog from '@/core/ui/Dialog.vue'
import SignaturePad from '@/core/ui/SignaturePad.vue'
import { clientService } from '@/domains/clients/services/clientService'
import { formatLocalDate } from '@/core/utils/date'

const router = useRouter()

const alertState = reactive({
  isOpen: false,
  title: '',
  message: '',
  onClose: null as (() => void) | null
})

const showAlert = (title: string, message: string, onClose?: () => void) => {
  alertState.title = title
  alertState.message = message
  alertState.onClose = onClose || null
  alertState.isOpen = true
}

const handleAlertClose = () => {
  alertState.isOpen = false
  if (alertState.onClose) {
    alertState.onClose()
  }
}

const form = reactive({
  nombres: '',
  apellidos: '',
  celular: '',
  esFiado: false,
  precio: 50,
  duracionMeses: 1,
  tipoSuscripcion: 'interdiaria' as 'diaria' | 'interdiaria',
  tipoAsesoramiento: 'sin_trainer' as 'con_trainer' | 'sin_trainer',
  peso: '',
  fechaIngreso: formatLocalDate(new Date()),
  firmaDigital: ''
})

watch(() => form.tipoAsesoramiento, (tipo) => {
  if (tipo === 'sin_trainer') {
    form.peso = ''
  }
})

const mesOptions = ['1er mes', '2do mes', '3er mes', '4to mes', '5to mes', '6to mes', '7mo mes', '8vo mes', '9no mes', '10mo mes', '11vo mes', '12vo mes']
const mesActual = ref(1)

watch(mesActual, (mes) => {
  const today = new Date()
  const fecha = new Date(today.getFullYear(), today.getMonth() - (mes - 1), today.getDate())
  form.fechaIngreso = formatLocalDate(fecha)
})

const saveClient = async () => {
  try {
    await clientService.createClient({
      nombres: form.nombres,
      apellidos: form.apellidos,
      celular: form.celular,
      esFiado: form.esFiado,
      precio: Number(form.precio),
      duracionMeses: Number(form.duracionMeses),
      tipoSuscripcion: form.tipoSuscripcion,
      tipoAsesoramiento: form.tipoAsesoramiento,
      peso: form.tipoAsesoramiento === 'con_trainer' ? Number(form.peso) : null,
      fechaIngreso: form.fechaIngreso,
      firmaDigital: form.firmaDigital || undefined,
      fechaHoraFirma: form.firmaDigital ? new Date().toLocaleString('es-ES') : undefined,
      ultimaHoraActividad: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      esRenovacion: false
    })
    showAlert('Éxito', 'Cliente guardado con éxito.', () => {
      router.push('/clients')
    })
  } catch (err) {
    console.error('Error guardando cliente:', err)
    showAlert('Error', 'Hubo un error al guardar el cliente.')
  }
}

const cancel = () => {
  router.push('/clients')
}
</script>

<style scoped>
.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 15px;
}

.form-card {
  max-width: 800px;
}

.client-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.two-cols {
  flex-direction: row;
}

.two-cols > .form-group {
  flex: 1;
}

.half-width {
  width: 50%;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
}

.text-xs {
  font-size: 12px;
  font-weight: 400;
}

.text-muted {
  color: var(--text-muted);
}

.form-input {
  padding: 12px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  font-size: 15px;
  color: var(--text-main);
  background-color: var(--bg-white);
  transition: var(--transition);
}

.form-input:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-icon .form-input {
  width: 100%;
}

.currency-symbol {
  position: absolute;
  left: 14px;
  color: var(--text-muted);
  font-weight: 500;
}

.pl-36 {
  padding-left: 38px !important;
}

.unit-symbol {
  position: absolute;
  right: 14px;
  color: var(--text-muted);
  font-weight: 500;
}

.pr-32 {
  padding-right: 36px !important;
}

/* Radio buttons */
.radio-group {
  display: flex;
  gap: 20px;
  margin-top: 4px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: var(--text-main);
  cursor: pointer;
}

.radio-label input[type="radio"] {
  display: none;
}

.radio-custom {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-color);
  border-radius: 50%;
  display: inline-block;
  position: relative;
  transition: var(--transition);
}

.radio-label input[type="radio"]:checked + .radio-custom {
  border-color: var(--primary);
}

.radio-label input[type="radio"]:checked + .radio-custom::after {
  content: '';
  width: 10px;
  height: 10px;
  background-color: var(--primary);
  border-radius: 50%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .two-cols { flex-direction: column; gap: 16px; }
  .form-row { gap: 16px; }
  .form-actions { flex-direction: column-reverse; justify-content: stretch; }
  .form-actions button { width: 100%; justify-content: center; }
}
</style>
