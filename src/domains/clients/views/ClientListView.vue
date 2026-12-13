<template>
  <div class="client-list-view">
    <header class="page-header">
      <div class="header-titles">
        <h1 class="page-title">Clientes</h1>
        <p class="page-subtitle">Gestiona todos los clientes del gimnasio.</p>
      </div>
      <router-link to="/clients/new">
        <Button variant="primary">
          <template #icon-left><Plus :size="18" /></template>
          Nuevo Cliente
        </Button>
      </router-link>
    </header>

    <div class="list-controls">
      <div class="search-box">
        <Search class="search-icon" :size="20"/>
        <input 
          type="text" 
          placeholder="Buscar cliente por nombre..." 
          class="search-input"
          v-model="searchQuery"
        />
      </div>
      
      <div class="filters">
        <select v-model="filterSubscription" class="filter-select">
          <option value="">Tipo de suscripción</option>
          <option value="diaria">Diaria</option>
          <option value="interdiaria">Interdiaria</option>
        </select>
        
        <select v-model="filterTrainer" class="filter-select">
          <option value="">¿Trainer?</option>
          <option value="yes">Con Trainer</option>
          <option value="no">Sin Trainer</option>
        </select>
        
        <select v-model="filterFiado" class="filter-select">
          <option value="">¿Deuda?</option>
          <option value="yes">Sí (Fiado)</option>
          <option value="no">No</option>
        </select>
      </div>
    </div>

    <Card class="table-container">
      <table class="modern-table">
        <thead>
          <tr>
            <th>Nombre completo</th>
            <th>Celular</th>
            <th>Tipo Suscripción</th>
            <th>Precio</th>
            <th>Trainer</th>
            <th>Peso (kg)</th>
            <th>Fecha Ingreso</th>
            <th>Mes Actual</th>
            <th>Estado</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="client in filteredClients" :key="client.id">
            <td data-label="Nombre completo" class="font-medium">{{ client.nombres }} {{ client.apellidos }}</td>
            <td data-label="Celular">{{ client.celular || '-' }}</td>
            <td data-label="Tipo Suscripción">
              <div style="display: flex; align-items: center; gap: 8px; white-space: nowrap;">
                <span class="badge border-primary text-primary">{{ client.tipoSuscripcion }}</span>
                <span class="text-xs text-muted">({{ client.duracionMeses }} mes/es)</span>
              </div>
            </td>
            <td data-label="Precio">
              <div style="display: flex; align-items: center; gap: 8px; white-space: nowrap;">
                S/. {{ client.precio }}
                <span v-if="client.esFiado" class="badge" style="background-color: rgba(245, 158, 11, 0.2); color: #d97706;">Fiado</span>
              </div>
            </td>
            <td data-label="Trainer">
              <span v-if="client.tipoAsesoramiento === 'con_trainer'" class="badge bg-green text-green">Sí</span>
              <span v-else class="badge bg-gray text-muted">No</span>
            </td>
            <td data-label="Peso (kg)">{{ client.peso != null ? `${client.peso} kg` : '-' }}</td>
            <td data-label="Fecha Ingreso">{{ client.fechaIngreso }}</td>
            <td data-label="Mes Actual">{{ mesActualLabel(client) }}</td>
            <td data-label="Estado">
              <span v-if="client.isPausado" class="status-dot warning">Pausado</span>
              <span v-else-if="client.estado === 'activo'" class="status-dot success">Activo</span>
              <span v-else class="status-dot danger">Inactivo</span>
            </td>
            <td data-label="Acciones" class="actions text-right">
              <div class="table-actions">
                <Button v-if="client.esFiado" variant="ghost" size="sm" class="btn-icon" style="color: #f59e0b" title="Marcar como pagado" @click="marcarPagado(client)">
                  <CheckCircle :size="16"/>
                </Button>
                <Button v-if="client.isPausado" variant="ghost" size="sm" class="btn-icon" style="color: #3b82f6" title="Reanudar suscripción" @click="handleResume(client)">
                  <PlayCircle :size="16"/>
                </Button>
                <Button v-else variant="ghost" size="sm" class="btn-icon" style="color: #6366f1" title="Pausar/Congelar" @click="openPauseDialog(client)">
                  <PauseCircle :size="16"/>
                </Button>
                <Button variant="ghost" size="sm" class="btn-icon text-main" @click="viewDetails(client)">
                  <Info :size="16"/>
                </Button>
                <Button v-if="client.celular" variant="ghost" size="sm" class="btn-icon" style="color: #10b981" title="Enviar comprobante por WhatsApp" @click="enviarComprobantePorWhatsApp(client)">
                  <MessageCircle :size="16"/>
                </Button>
                <Button variant="ghost" size="sm" class="btn-icon">
                  <Edit2 :size="16" @click="openEditDialog(client)"/>
                </Button>
                <Button variant="ghost" size="sm" class="btn-icon text-danger" @click="deleteClient(client.id)">
                  <Trash2 :size="16" />
                </Button>
              </div>
            </td>
          </tr>
          
          <tr v-if="filteredClients.length === 0">
            <td colspan="8" class="empty-state">
              No se encontraron clientes.
            </td>
          </tr>
        </tbody>
      </table>
    </Card>

    <Dialog v-model:isOpen="isDialogOpen" title="Editar Cliente">
      <form @submit.prevent="saveEdit" class="client-form">
        <div class="form-row two-cols">
          <div class="form-group">
            <label for="edit-nombres">Nombres</label>
            <input type="text" id="edit-nombres" v-model="editForm.nombres" required class="form-input" />
          </div>
          <div class="form-group">
            <label for="edit-apellidos">Apellidos</label>
            <input type="text" id="edit-apellidos" v-model="editForm.apellidos" required class="form-input" />
          </div>
        </div>

        <div class="form-row two-cols">
          <div class="form-group">
            <label for="edit-celular">Celular</label>
            <input type="tel" id="edit-celular" v-model="editForm.celular" class="form-input" />
          </div>
          <div class="form-group">
            <label>Estado del pago</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" :value="false" v-model="editForm.esFiado" />
                <span class="radio-custom"></span>
                Pagado
              </label>
              <label class="radio-label">
                <input type="radio" :value="true" v-model="editForm.esFiado" />
                <span class="radio-custom"></span>
                Fiado
              </label>
            </div>
          </div>
        </div>

        <div class="form-row two-cols">
          <div class="form-group">
            <label for="edit-precio">Precio</label>
            <div class="input-with-icon">
              <span class="currency-symbol">S/.</span>
              <input type="number" id="edit-precio" v-model="editForm.precio" required min="0" step="0.01" class="form-input pl-36"/>
            </div>
          </div>
          <div class="form-group">
            <label for="edit-fecha">Fecha de Ingreso</label>
            <input type="date" id="edit-fecha" v-model="editForm.fechaIngreso" required class="form-input" />
          </div>
        </div>

        <div class="form-row two-cols">
          <div class="form-group">
            <label for="edit-peso">Peso (kg) <span v-if="editForm.tipoAsesoramiento === 'sin_trainer'" class="text-xs text-muted">(bloqueado, sin trainer)</span></label>
            <div class="input-with-icon">
              <input type="number" id="edit-peso" v-model="editForm.peso" :required="editForm.tipoAsesoramiento === 'con_trainer'" :disabled="editForm.tipoAsesoramiento === 'sin_trainer'" min="0" step="0.1" class="form-input pr-32"/>
              <span class="unit-symbol">kg</span>
            </div>
          </div>
          <div class="form-group">
            <label for="edit-duracion">Meses Pagados</label>
            <input type="number" id="edit-duracion" v-model="editForm.duracionMeses" required min="1" step="1" class="form-input" />
          </div>
        </div>

        <div class="form-row two-cols">
          <div class="form-group">
            <label>Tipo de suscripción</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="diaria" v-model="editForm.tipoSuscripcion" />
                <span class="radio-custom"></span> Diaria
              </label>
              <label class="radio-label">
                <input type="radio" value="interdiaria" v-model="editForm.tipoSuscripcion" />
                <span class="radio-custom"></span> Interdiaria
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Tipo de asesoramiento</label>
            <div class="radio-group">
              <label class="radio-label">
                <input type="radio" value="con_trainer" v-model="editForm.tipoAsesoramiento" />
                <span class="radio-custom"></span> Con Trainer
              </label>
              <label class="radio-label">
                <input type="radio" value="sin_trainer" v-model="editForm.tipoAsesoramiento" />
                <span class="radio-custom"></span> Sin Trainer
              </label>
            </div>
          </div>
        </div>

        <div class="form-actions">
           <Button type="button" variant="secondary" @click="isDialogOpen = false">
             Cancelar
           </Button>
           <Button type="submit" variant="primary">
             Guardar
           </Button>
        </div>
      </form>
    </Dialog>

    <Dialog v-model:isOpen="isDetailsDialogOpen" title="Detalles del Cliente">
      <div v-if="selectedClient" class="client-details">
        <div class="detail-row">
          <div class="detail-group">
            <label>Nombre Completo</label>
            <p>{{ selectedClient.nombres }} {{ selectedClient.apellidos }}</p>
          </div>
          <div class="detail-group align-right">
            <label>Estado</label>
            <p>
              <span v-if="selectedClient.isPausado" class="status-dot warning">Pausado</span>
              <span v-else-if="selectedClient.estado === 'activo'" class="status-dot success">Activo</span>
              <span v-else class="status-dot danger">Inactivo</span>
            </p>
          </div>
        </div>

        <div class="detail-row">
          <div class="detail-group">
            <label>Celular</label>
            <p>{{ selectedClient.celular || 'No registrado' }}</p>
          </div>
          <div class="detail-group align-right">
            <label>¿Pago Pendiente?</label>
            <p>
              <span v-if="selectedClient.esFiado" class="status-dot warning">Sí (Fiado)</span>
              <span v-else class="status-dot success">No (Pagado)</span>
            </p>
          </div>
        </div>

        <div class="detail-row">
          <div class="detail-group">
            <label>Tipo Suscripción</label>
            <p><span class="badge border-primary text-primary">{{ selectedClient.tipoSuscripcion }}</span></p>
          </div>
          <div class="detail-group align-right">
            <label>Precio</label>
            <p>S/. {{ selectedClient.precio }} / {{ selectedClient.duracionMeses }} mes(es)</p>
          </div>
        </div>
        
        <div class="detail-row">
          <div class="detail-group">
            <label>Trainer</label>
            <p>{{ selectedClient.tipoAsesoramiento === 'con_trainer' ? 'Sí' : 'No' }}</p>
          </div>
          <div class="detail-group align-right">
            <label>Peso Inicial</label>
            <p>{{ selectedClient.peso != null ? `${selectedClient.peso} kg` : 'No aplica' }}</p>
          </div>
        </div>
        
        <div class="detail-group">
          <label>Fecha de Ingreso / Renovación</label>
          <p>{{ selectedClient.fechaIngreso }}</p>
        </div>

        <div class="detail-group signature-section" v-if="selectedClient.firmaDigital">
          <label>Firma de Conformidad</label>
          <div class="signature-box">
             <img :src="selectedClient.firmaDigital" alt="Firma del cliente" />
          </div>
          <p class="signature-date" v-if="selectedClient.fechaHoraFirma">Firmado el: {{ selectedClient.fechaHoraFirma }}</p>
          <p class="signature-date" v-else>Firma registrada en el sistema.</p>
        </div>
      </div>
      <div class="form-actions mt-4" style="flex-wrap: wrap; justify-content: space-between; gap: 12px;">
         <Button v-if="selectedClient?.celular" type="button" variant="primary" style="flex: 1; min-width: 200px; justify-content: center; background-color: #10b981; border-color: #10b981;" @click="enviarComprobantePorWhatsApp(selectedClient)">
           <template #icon-left><MessageCircle :size="18" /></template>
           Enviar Comprobante
         </Button>
         <Button type="button" variant="secondary" style="flex: 1; min-width: 200px; justify-content: center;" @click="isDetailsDialogOpen = false">Cerrar Detalles</Button>
      </div>
    </Dialog>

    <Dialog v-model:isOpen="alertState.isOpen" :title="alertState.title">
      <div style="padding-bottom: 24px; color: var(--text-main); font-size: 15px;">
        {{ alertState.message }}
      </div>
      <div class="form-actions" style="margin-top: 0; padding-top: 0; border-top: none; justify-content: flex-end; gap: 12px; display: flex;">
         <Button v-if="alertState.showCancel" type="button" variant="secondary" @click="handleAlertCancel">
           Cancelar
         </Button>
         <Button type="button" variant="primary" @click="handleAlertConfirm">
           Aceptar
         </Button>
      </div>
    </Dialog>
    <Dialog v-model:isOpen="isPauseDialogOpen" title="Pausar Suscripción">
      <form @submit.prevent="confirmPause" class="client-form">
        <div class="form-group">
          <label for="pause-days">Días de pausa (Ausencia)</label>
          <input type="number" id="pause-days" v-model="pauseDays" required min="1" max="14" class="form-input" />
          <p class="text-xs text-muted" style="margin-top: 4px;">Ingresa un valor entre 1 y 14. La suscripción se reanudará de forma automática y los días se extenderán.</p>
        </div>
        <div class="form-actions pt-2" style="border-top: none;">
           <Button type="button" variant="secondary" @click="isPauseDialogOpen = false">
             Cancelar
           </Button>
           <Button type="submit" variant="primary">
             Pausar
           </Button>
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { Plus, Search, Edit2, Trash2, Info, MessageCircle, CheckCircle, PauseCircle, PlayCircle } from 'lucide-vue-next'
import Button from '@/core/ui/Button.vue'
import Card from '@/core/ui/Card.vue'
import Dialog from '@/core/ui/Dialog.vue'
import { clientService, type Cliente } from '@/domains/clients/services/clientService'
import { parseLocalDate, formatLocalDate } from '@/core/utils/date'

const clients = ref<Cliente[]>([])

let unsubscribe: (() => void) | null = null
let tickInterval: ReturnType<typeof setInterval> | null = null
const tick = ref(Date.now())

onMounted(() => {
  unsubscribe = clientService.subscribeClients((data) => {
    clients.value = data
  })
  tickInterval = setInterval(() => {
    tick.value = Date.now()
  }, 60000)
})

onUnmounted(() => {
  unsubscribe?.()
  if (tickInterval) clearInterval(tickInterval)
})

const mesOptions = ['1er mes', '2do mes', '3er mes', '4to mes', '5to mes', '6to mes', '7mo mes', '8vo mes', '9no mes', '10mo mes', '11vo mes', '12vo mes']

const mesActualLabel = (client: Cliente): string => {
  tick.value // dependencia reactiva: fuerza recalculo con el paso del tiempo
  if (!client.fechaIngreso) return '-'

  const start = parseLocalDate(client.fechaIngreso)

  let referencia = new Date()
  referencia.setHours(0, 0, 0, 0)
  if (client.isPausado && client.fechaPausa) {
    referencia = parseLocalDate(client.fechaPausa)
  }

  let meses = (referencia.getFullYear() - start.getFullYear()) * 12 + (referencia.getMonth() - start.getMonth())
  if (referencia.getDate() < start.getDate()) meses--
  const mesNumero = Math.max(1, meses + 1)

  return mesOptions[mesNumero - 1] || `${mesNumero}to mes`
}

const searchQuery = ref('')
const filterSubscription = ref('')
const filterTrainer = ref('')
const filterFiado = ref('')

const clientSortTime = (c: Cliente): number => {
  if (!c.fechaIngreso) return 0
  const fecha = parseLocalDate(c.fechaIngreso)
  if (c.ultimaHoraActividad) {
    const [h, m] = c.ultimaHoraActividad.split(':').map(Number)
    fecha.setHours(h || 0, m || 0, 0, 0)
  }
  return fecha.getTime()
}

const filteredClients = computed(() => {
  return clients.value
    .filter(c => {
      const matchSearch = (c.nombres + ' ' + c.apellidos).toLowerCase().includes(searchQuery.value.toLowerCase())
      const matchSub = filterSubscription.value ? c.tipoSuscripcion.toLowerCase() === filterSubscription.value : true
      const matchTrainer = filterTrainer.value
        ? (filterTrainer.value === 'yes' ? c.tipoAsesoramiento === 'con_trainer' : c.tipoAsesoramiento === 'sin_trainer')
        : true
      const matchFiado = filterFiado.value
        ? (filterFiado.value === 'yes' ? c.esFiado : !c.esFiado)
        : true

      return matchSearch && matchSub && matchTrainer && matchFiado
    })
    .sort((a, b) => clientSortTime(b) - clientSortTime(a))
})

const alertState = reactive({
  isOpen: false,
  title: '',
  message: '',
  showCancel: false,
  onConfirm: null as (() => void) | null,
  onCancel: null as (() => void) | null
})

const showAlert = (title: string, message: string) => {
  alertState.title = title
  alertState.message = message
  alertState.showCancel = false
  alertState.onConfirm = null
  alertState.onCancel = null
  alertState.isOpen = true
}

const confirmAction = (title: string, message: string): Promise<boolean> => {
  return new Promise((resolve) => {
    alertState.title = title
    alertState.message = message
    alertState.showCancel = true
    alertState.onConfirm = () => {
      alertState.isOpen = false
      resolve(true)
    }
    alertState.onCancel = () => {
      alertState.isOpen = false
      resolve(false)
    }
    alertState.isOpen = true
  })
}

const handleAlertConfirm = () => {
  if (alertState.onConfirm) {
    alertState.onConfirm()
  } else {
    alertState.isOpen = false
  }
}

const handleAlertCancel = () => {
  if (alertState.onCancel) {
    alertState.onCancel()
  } else {
    alertState.isOpen = false
  }
}

const deleteClient = async (id: string) => {
  const confirmed = await confirmAction('Eliminar Cliente', '¿Estás seguro de que deseas eliminar este cliente?')
  if (confirmed) {
    try {
      await clientService.deleteClient(id)
      clients.value = clients.value.filter(c => c.id !== id)
    } catch (err) {
      console.error('Error eliminando cliente:', err)
      showAlert('Error', 'Hubo un error al eliminar el cliente.')
    }
  }
}

const marcarPagado = async (client: Cliente) => {
  const confirmed = await confirmAction('Confirmar Pago', '¿Confirmas que el cliente ya realizó el pago?')
  if (confirmed) {
    try {
      const updatedClient = await clientService.updateClient(client.id, { esFiado: false })
      const index = clients.value.findIndex(c => c.id === client.id)
      if (index !== -1) {
        clients.value[index] = updatedClient
      }
      showAlert('Éxito', 'Pago registrado con éxito.')
    } catch (err) {
      console.error('Error registrando pago:', err)
      showAlert('Error', 'Error al registrar pago.')
    }
  }
}

const isDetailsDialogOpen = ref(false)
const selectedClient = ref<Cliente | null>(null)

const viewDetails = (client: Cliente) => {
  selectedClient.value = client
  isDetailsDialogOpen.value = true
}

const enviarComprobantePorWhatsApp = (client: Cliente) => {
  if (!client.celular) {
    showAlert('Aviso', 'El cliente no tiene un número de celular registrado.')
    return
  }
  
  let phone = client.celular.replace(/\D/g, '')
  if (phone.length === 9) {
    phone = '51' + phone
  }

  const trainerText = client.tipoAsesoramiento === 'con_trainer' ? 'Sí' : 'No'
  const planText = client.tipoSuscripcion.charAt(0).toUpperCase() + client.tipoSuscripcion.slice(1)
  
  const text = `Hola ${client.nombres}, este es tu comprobante de inscripción en Gym Manager 
  
*Detalles de Membresía:*
- Plan: ${planText}
- Duración: ${client.duracionMeses} Mes(es)
- Precio: S/. ${client.precio}
- Trainer: ${trainerText}
- Fecha de Ingreso: ${client.fechaIngreso}

¡Gracias por unirte a la familia! :)`

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
  window.open(url, '_blank')
}

const isDialogOpen = ref(false)
const editingId = ref('')
const editForm = reactive({
  nombres: '',
  apellidos: '',
  celular: '',
  esFiado: false,
  precio: 50,
  duracionMeses: 1,
  tipoSuscripcion: 'interdiaria' as 'diaria' | 'interdiaria',
  tipoAsesoramiento: 'sin_trainer' as 'con_trainer' | 'sin_trainer',
  peso: null as number | null,
  fechaIngreso: ''
})

watch(() => editForm.tipoAsesoramiento, (tipo) => {
  if (tipo === 'sin_trainer') {
    editForm.peso = null
  }
})

const openEditDialog = (client: Cliente) => {
  editingId.value = client.id
  Object.assign(editForm, {
    nombres: client.nombres,
    apellidos: client.apellidos,
    celular: client.celular || '',
    esFiado: client.esFiado || false,
    precio: client.precio,
    duracionMeses: client.duracionMeses,
    tipoSuscripcion: client.tipoSuscripcion,
    tipoAsesoramiento: client.tipoAsesoramiento,
    peso: client.peso,
    fechaIngreso: client.fechaIngreso
  })
  isDialogOpen.value = true
}

const saveEdit = async () => {
  try {
    const updatedClient = await clientService.updateClient(editingId.value, {
      ...editForm,
      peso: editForm.tipoAsesoramiento === 'con_trainer' ? Number(editForm.peso) : null
    })
    const index = clients.value.findIndex(c => c.id === editingId.value)
    if (index !== -1) {
      clients.value[index] = updatedClient
    }
    isDialogOpen.value = false
    showAlert('Éxito', 'Cliente actualizado con éxito.')
  } catch (err) {
    console.error('Error actualizando cliente:', err)
    showAlert('Error', 'Error al actualizar el cliente.')
  }
}

const isPauseDialogOpen = ref(false)
const pauseDays = ref(1)
const clientToPause = ref<Cliente | null>(null)

const openPauseDialog = (client: Cliente) => {
  clientToPause.value = client
  pauseDays.value = 1
  isPauseDialogOpen.value = true
}

const confirmPause = async () => {
  if (!clientToPause.value) return
  if (pauseDays.value < 1 || pauseDays.value > 14) {
    showAlert('Error', 'Los días deben ser entre 1 y 14.')
    return
  }
  isPauseDialogOpen.value = false
  try {
    const hoy = formatLocalDate(new Date())
    const updates = {
      isPausado: true,
      fechaPausa: hoy,
      diasDeseadosPausa: pauseDays.value
    }
    const updated = await clientService.updateClient(clientToPause.value.id, updates)
    const index = clients.value.findIndex(c => c.id === clientToPause.value!.id)
    if (index !== -1) clients.value[index] = updated
    showAlert('Éxito', 'Suscripción congelada. Se reanudará después de ' + pauseDays.value + ' días automáticamente.')
  } catch(e) {
    showAlert('Error', 'No se pudo pausar la suscripción.')
  }
}

const handleResume = async (client: Cliente) => {
  const confirmed = await confirmAction('Reanudar', '¿Deseas reanudar la suscripción ahora de forma manual?')
  if (!confirmed) return
  
  try {
    const hoy = new Date()
    hoy.setHours(0,0,0,0)
    const pDate = client.fechaPausa ? parseLocalDate(client.fechaPausa) : new Date()
    pDate.setHours(0,0,0,0)
    let diasPausados = Math.floor((hoy.getTime() - pDate.getTime()) / (1000 * 3600 * 24))
    if (diasPausados < 0) diasPausados = 0
    if (client.diasDeseadosPausa && diasPausados > client.diasDeseadosPausa) {
        diasPausados = client.diasDeseadosPausa
    }

    let fIngreso = client.fechaIngreso ? parseLocalDate(client.fechaIngreso) : new Date()
    fIngreso.setDate(fIngreso.getDate() + diasPausados)

    // Evitar que la fecha resultante sea inválida
    if (isNaN(fIngreso.getTime())) fIngreso = new Date()

    const updates = {
      isPausado: false,
      fechaPausa: '',
      diasDeseadosPausa: 0,
      fechaIngreso: formatLocalDate(fIngreso)
    }
    const updated = await clientService.updateClient(client.id, updates)
    const index = clients.value.findIndex(c => c.id === client.id)
    if (index !== -1) clients.value[index] = updated
    showAlert('Éxito', 'Suscripción reanudada. Se extendió la vigencia por ' + diasPausados + ' día(s).')
  } catch(e) {
    showAlert('Error', 'No se pudo reanudar.')
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.list-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  width: 100%;
  padding: 10px 16px 10px 40px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background-color: var(--bg-white);
  color: var(--text-main);
  font-size: 14px;
  transition: var(--transition);
}

.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.filters {
  display: flex;
  gap: 12px;
}

.filter-select {
  padding: 10px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background-color: var(--bg-white);
  font-size: 14px;
  color: var(--text-main);
  cursor: pointer;
}

.table-container {
  overflow-x: auto;
  padding: 0;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.modern-table th {
  padding: 16px 24px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-color);
}

.modern-table th:first-child { border-top-left-radius: var(--radius-lg); }
.modern-table th:last-child { border-top-right-radius: var(--radius-lg); }

.modern-table td {
  padding: 16px 24px;
  font-size: 14px;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.2s;
}

.modern-table tbody tr:hover td {
  background-color: var(--bg-color);
}

.modern-table tbody tr:last-child td {
  border-bottom: none;
}

.font-medium {
  font-weight: 500;
}

.text-right {
  text-align: right;
}

.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}

.btn-icon {
  padding: 6px;
  color: var(--text-muted);
}
.btn-icon:hover {
  color: var(--primary);
}
.btn-icon.text-danger:hover {
  color: var(--danger);
  background-color: rgba(239, 68, 68, 0.1);
}

.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
}

.border-primary { border: 1px solid var(--primary); }
.text-primary { color: var(--primary); }
.bg-green { background-color: var(--primary-soft); }
.text-green { color: var(--primary); }
.bg-gray { background-color: var(--bg-color); }

.text-xs { font-size: 12px; }

.status-dot {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
}

.status-dot::before {
  content: '';
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.success::before { background-color: var(--primary); box-shadow: 0 0 0 2px var(--primary-soft); }
.status-dot.warning::before { background-color: var(--warning); box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2); }
.status-dot.danger::before { background-color: var(--danger); box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2); }

.empty-state {
  padding: 48px;
  text-align: center;
  color: var(--text-muted);
}

.client-form { display: flex; flex-direction: column; gap: 24px; }
.form-row { display: flex; flex-direction: column; gap: 24px; }
.two-cols { flex-direction: row; }
.two-cols > .form-group { flex: 1; }
.form-group { display: flex; flex-direction: column; gap: 8px; }
.form-group label { font-size: 14px; font-weight: 600; color: var(--text-main); }
.form-input { padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-size: 15px; color: var(--text-main); background-color: var(--bg-white); transition: var(--transition); }
.form-input:focus { border-color: var(--primary); outline: none; box-shadow: 0 0 0 3px var(--primary-soft); }
.input-with-icon { position: relative; display: flex; align-items: center; }
.input-with-icon .form-input { width: 100%; }
.currency-symbol { position: absolute; left: 14px; color: var(--text-muted); font-weight: 500; }
.pl-36 { padding-left: 38px !important; }
.unit-symbol { position: absolute; right: 14px; color: var(--text-muted); font-weight: 500; }
.pr-32 { padding-right: 36px !important; }
.radio-group { display: flex; gap: 20px; margin-top: 4px; }
.radio-label { display: flex; align-items: center; gap: 8px; font-weight: 500; color: var(--text-main); cursor: pointer; }
.radio-label input[type="radio"] { display: none; }
.radio-custom { width: 20px; height: 20px; border: 2px solid var(--border-color); border-radius: 50%; display: inline-block; position: relative; transition: var(--transition); }
.radio-label input[type="radio"]:checked + .radio-custom { border-color: var(--primary); }
.radio-label input[type="radio"]:checked + .radio-custom::after { content: ''; width: 10px; height: 10px; background-color: var(--primary); border-radius: 50%; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
.form-actions { display: flex; justify-content: flex-end; gap: 16px; margin-top: 16px; padding-top: 24px; border-top: 1px solid var(--border-color); }

.client-details { display: flex; flex-direction: column; gap: 20px; }
.detail-row { display: flex; gap: 16px; }
.detail-row > .detail-group { flex: 1; }
.detail-group { display: flex; flex-direction: column; gap: 4px; }
.detail-group.align-right { text-align: right; align-items: flex-end; }
.detail-group label { font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }
.detail-group p { font-size: 15px; color: var(--text-main); font-weight: 500; margin: 0; }
.signature-section { margin-top: 8px; padding-top: 16px; border-top: 1px dashed var(--border-color); }
.signature-box { background-color: #ffffff; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 8px; height: 120px; display: flex; justify-content: center; align-items: center; overflow: hidden; }
.signature-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
.signature-date { font-size: 13px !important; color: var(--text-muted) !important; margin-top: 4px !important; font-style: italic; }
.mt-4 { margin-top: 24px; border: none; padding-top: 0; }

@media (max-width: 768px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 16px; }
  .page-header a { width: 100%; }
  .page-header button { width: 100%; justify-content: center; }
  .list-controls { flex-direction: column; align-items: stretch; }
  .search-box { max-width: 100%; }
  .filters { flex-direction: column; }
  
  .modern-table { min-width: unset; width: 100%; border: none; }
  .modern-table thead { display: none; }
  .modern-table tbody tr {
    display: flex;
    flex-direction: column;
    margin-bottom: 16px;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    background-color: var(--bg-white);
    padding: 16px;
  }
  .modern-table td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid var(--border-color);
  }
  .modern-table td:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .modern-table td::before {
    content: attr(data-label);
    font-weight: 600;
    color: var(--text-muted);
    font-size: 13px;
    text-transform: uppercase;
  }
  .modern-table td.actions {
    justify-content: flex-end;
    gap: 8px;
    padding-top: 16px;
  }
  .modern-table td.actions::before {
    display: none;
  }
  
  .table-container { 
    margin: 0; 
    border-radius: 0; 
    background: transparent; 
    border: none; 
    box-shadow: none; 
    padding: 0;
  }
  
  .two-cols { flex-direction: column; gap: 16px; }
  .form-actions { flex-direction: column-reverse; }
  .form-actions button { width: 100%; justify-content: center; }
  
  .detail-row { flex-direction: column; gap: 16px; }
}
</style>
