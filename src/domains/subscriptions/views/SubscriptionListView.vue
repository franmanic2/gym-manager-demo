<template>
  <div class="subscription-list-view">
    <header class="page-header">
      <div class="header-titles">
        <h1 class="page-title">Suscripciones</h1>
        <p class="page-subtitle">Control y seguimiento de membresías activas y vencidas.</p>
      </div>
    </header>

    <div class="stats-overview">
      <div class="stat-pill success">
        <span class="dot"></span>
        <strong>{{ activeCount }}</strong> Activas
      </div>
      <div class="stat-pill warning">
        <span class="dot"></span>
        <strong>{{ warningCount }}</strong> Próximas a vencer
      </div>
      <div class="stat-pill danger">
        <span class="dot"></span>
        <strong>{{ dangerCount }}</strong> Vencidas
      </div>
    </div>

    <div class="list-controls">
      <div class="search-box">
        <Search class="search-icon" :size="20"/>
        <input 
          type="text" 
          placeholder="Buscar por nombre de cliente..." 
          class="search-input"
          v-model="searchQuery"
        />
      </div>
    </div>

    <Card class="table-container">
      <table class="modern-table">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Plan</th>
            <th>Fecha Inicio</th>
            <th>Fecha Fin</th>
            <th>Estado</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sub in filteredAndSortedSubscriptions" :key="sub.id" :class="{'bg-danger-light': sub.status === 'vencido'}">
            <td data-label="Cliente" class="font-medium text-main">{{ sub.clientName }}</td>
            <td data-label="Plan" class="text-muted">{{ sub.planName }}</td>
            <td data-label="Fecha Inicio">{{ sub.startDate }}</td>
            <td data-label="Fecha Fin">{{ sub.endDate }}</td>
            <td data-label="Estado">
              <span class="badge" :class="statusClass(sub.status)">
                {{ statusLabel(sub.status) }}
              </span>
            </td>
            <td data-label="Acciones" class="actions text-right">
              <div class="table-actions">
                <Button v-if="sub.status !== 'activo'" variant="outline" size="sm" class="action-btn text-warning" @click="openRenewDialog(sub.id)">
                  Renovar
                </Button>
                <Button v-else variant="ghost" size="sm" class="action-btn text-muted" disabled>
                  Vigente
                </Button>
              </div>
            </td>
          </tr>
          
          <tr v-if="filteredAndSortedSubscriptions.length === 0">
            <td colspan="6" class="empty-state" style="text-align: center; padding: 48px; color: var(--text-muted);">
              No se encontraron suscripciones.
            </td>
          </tr>
        </tbody>
      </table>
    </Card>

    <!-- Renew Dialog -->
    <Dialog v-model:isOpen="isRenewDialogOpen" title="Renovar Membresía">
      <form @submit.prevent="openConfirmDialog" class="renew-form">
        <div class="form-group">
          <label>Meses a renovar</label>
          <select v-model="renewMonths" class="form-input">
            <option :value="1">1 Mes</option>
            <option :value="2">2 Meses</option>
            <option :value="3">3 Meses</option>
            <option :value="6">6 Meses</option>
            <option :value="12">12 Meses (1 Año)</option>
          </select>
        </div>
        <div class="form-group mt-4">
          <label>Monto a Pagar</label>
          <div class="input-with-icon">
              <span class="currency-symbol">S/.</span>
              <input type="number" v-model="renewPrice" class="form-input pl-36" required min="0" step="0.01" />
          </div>
        </div>
        <div class="form-actions mt-4 text-center">
           <Button type="button" variant="secondary" style="flex:1; justify-content:center" @click="isRenewDialogOpen = false">Cancelar</Button>
           <Button type="submit" variant="primary" style="flex:1; justify-content:center">Siguiente</Button>
        </div>
      </form>
    </Dialog>

    <!-- Confirm Payment Dialog -->
    <Dialog v-model:isOpen="isConfirmDialogOpen" title="Confirmar Pago">
      <div class="confirm-message text-center">
        <p>¿Estás seguro de que el pago por <strong class="text-main">S/. {{ renewPrice.toFixed(2) }}</strong> ha sido realizado?</p>
        <p class="text-muted text-sm mt-3 pt-3" style="border-top: 1px solid var(--border-color)">Esta acción extenderá la membresía desde el día de hoy.</p>
      </div>
      <div class="form-actions mt-4 text-center">
         <Button type="button" variant="secondary" style="flex:1; justify-content:center" @click="isConfirmDialogOpen = false">Aún no</Button>
         <Button type="button" variant="primary" style="flex:1; justify-content:center" @click="confirmRenewal">Sí, pago confirmado</Button>
      </div>
    </Dialog>

    <!-- Alert Dialog -->
    <Dialog v-model:isOpen="alertState.isOpen" :title="alertState.title">
      <div style="padding-bottom: 24px; color: var(--text-main); font-size: 15px;">
        {{ alertState.message }}
      </div>
      <div class="form-actions mt-4 text-center" style="border-top: none; padding-top: 0; margin-top: 0;">
         <Button type="button" variant="primary" style="flex:1; justify-content:center" @click="handleAlertClose">Aceptar</Button>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { Search } from 'lucide-vue-next'
import Card from '@/core/ui/Card.vue'
import Button from '@/core/ui/Button.vue'
import Dialog from '@/core/ui/Dialog.vue'
import { subscriptionService, type Subscription } from '@/domains/subscriptions/services/subscriptionService'
import { clientService } from '@/domains/clients/services/clientService'

const subscriptions = ref<Subscription[]>([])

let unsubscribe: (() => void) | null = null

onMounted(() => {
  unsubscribe = subscriptionService.subscribeSubscriptions((data) => {
    subscriptions.value = data
  })
})

onUnmounted(() => {
  unsubscribe?.()
})

const activeCount = computed(() => subscriptions.value.filter(s => s.status === 'activo').length)
const warningCount = computed(() => subscriptions.value.filter(s => s.status === 'proximo_a_vencer').length)
const dangerCount = computed(() => subscriptions.value.filter(s => s.status === 'vencido').length)

const searchQuery = ref('')

const filteredAndSortedSubscriptions = computed(() => {
  let result = subscriptions.value
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(s => s.clientName.toLowerCase().includes(q))
  }
  
  const statusOrder: Record<string, number> = {
    'vencido': 1,
    'proximo_a_vencer': 2,
    'activo': 3
  }
  
  return [...result].sort((a, b) => {
    const orderA = statusOrder[a.status] || 99
    const orderB = statusOrder[b.status] || 99
    return orderA - orderB
  })
})

const statusClass = (status: string) => {
  switch(status) {
    case 'activo': return 'badge-success'
    case 'proximo_a_vencer': return 'badge-warning'
    case 'vencido': return 'badge-danger'
    default: return ''
  }
}

const statusLabel = (status: string) => {
  switch(status) {
    case 'activo': return 'Activa'
    case 'proximo_a_vencer': return 'Próxima a vencer'
    case 'vencido': return 'Vencida'
    default: return status
  }
}

const isRenewDialogOpen = ref(false)
const isConfirmDialogOpen = ref(false)
const renewId = ref('')
const renewMonths = ref(1)
const renewPrice = ref(50)

const openRenewDialog = async (id: string) => {
  renewId.value = id
  try {
     const client = await clientService.getClient(id)
     renewPrice.value = client.precio || 50
     renewMonths.value = client.duracionMeses || 1
  } catch(e) {
     renewPrice.value = 50
     renewMonths.value = 1
  }
  isRenewDialogOpen.value = true
}

const openConfirmDialog = () => {
  isRenewDialogOpen.value = false
  isConfirmDialogOpen.value = true
}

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

const confirmRenewal = async () => {
  isConfirmDialogOpen.value = false
  try {
      const newSub = await subscriptionService.renewSubscription(renewId.value, renewMonths.value, renewPrice.value)
      
      const index = subscriptions.value.findIndex(s => s.id === renewId.value)
      if (index !== -1) {
        subscriptions.value[index] = newSub
      }
      showAlert('Éxito', 'Membresía renovada con éxito.')
  } catch(err) {
      console.error('Error renovando', err)
      showAlert('Error', 'Ocurrió un error al renovar.')
  }
}
</script>

<style scoped>
.page-header {
  margin-bottom: 24px;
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

.stats-overview {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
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
  outline: none;
}

.stat-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-main);
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
}

.stat-pill.success .dot { background-color: var(--primary); }
.stat-pill.warning .dot { background-color: var(--warning); }
.stat-pill.danger .dot { background-color: var(--danger); }

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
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

.modern-table td {
  padding: 16px 24px;
  font-size: 14px;
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.2s;
}

.modern-table tbody tr:hover td {
  background-color: var(--bg-color);
}
.modern-table tbody tr.bg-danger-light:hover td {
  background-color: rgba(239, 68, 68, 0.15);
}

.modern-table tbody tr:last-child td {
  border-bottom: none;
}

.font-medium {
  font-weight: 500;
}

.text-main { color: var(--text-main); }
.text-muted { color: var(--text-muted); }

.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
}

.badge-success { background-color: var(--primary-soft); color: var(--primary); }
.badge-warning { background-color: rgba(245, 158, 11, 0.2); color: var(--warning); }
.badge-danger { background-color: rgba(239, 68, 68, 0.2); color: var(--danger); }

.bg-danger-light td {
  background-color: rgba(239, 68, 68, 0.05);
}

.text-right { text-align: right; }
.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  text-transform: uppercase;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.form-group { display: flex; flex-direction: column; gap: 8px; }
.form-group label { font-size: 14px; font-weight: 600; color: var(--text-main); }
.form-input { padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-size: 15px; color: var(--text-main); background-color: var(--bg-white); transition: var(--transition); }
.form-input:focus { border-color: var(--primary); outline: none; box-shadow: 0 0 0 3px var(--primary-soft); }
.input-with-icon { position: relative; display: flex; align-items: center; }
.input-with-icon .form-input { width: 100%; }
.currency-symbol { position: absolute; left: 14px; color: var(--text-muted); font-weight: 500; }
.pl-36 { padding-left: 38px !important; }
.form-actions { display: flex; gap: 16px; margin-top: 16px; padding-top: 24px; border-top: 1px solid var(--border-color); }
.text-center { text-align: center; }
.text-sm { font-size: 13px; }
.mt-2 { margin-top: 8px; }
.mt-3 { margin-top: 12px; }
.mt-4 { margin-top: 16px; }
.pt-2 { padding-top: 8px; }
.pt-3 { padding-top: 12px; }

@media (max-width: 768px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 16px; }
  .stats-overview { flex-direction: column; }
  .stat-pill { width: 100%; justify-content: flex-start; }
  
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
}
</style>
