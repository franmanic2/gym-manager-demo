<template>
  <div class="dashboard">
    <header class="page-header">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Vista rápida del estado del gym.</p>
    </header>

    <div class="metrics-grid">
      <Card class="metric-card">
        <div class="metric-icon bg-primary-soft text-primary">
          <Users :size="24" />
        </div>
        <div class="metric-content">
          <p class="metric-label">Total clientes activos</p>
          <h3 class="metric-value">{{ activeClientsCount }}</h3>
        </div>
      </Card>

      <Card class="metric-card">
        <div class="metric-icon bg-green text-green">
          <Wallet :size="24" />
        </div>
        <div class="metric-content" style="flex: 1;">
          <p class="metric-label" style="display: flex; align-items: center;">
            Ingresos estimados (Mes)
            <button class="toggle-visibility" @click="isIncomeVisible = !isIncomeVisible" title="Mostrar/Ocultar ingresos">
              <Eye v-if="!isIncomeVisible" :size="14" />
              <EyeOff v-else :size="14" />
            </button>
          </p>
          <h3 class="metric-value">
            <span v-if="isIncomeVisible">S/. {{ estimatedIncome }}</span>
            <span v-else>S/. ***.**</span>
          </h3>
        </div>
      </Card>

      <Card class="metric-card">
        <div class="metric-icon bg-blue text-blue">
          <UserPlus :size="24" />
        </div>
        <div class="metric-content">
          <p class="metric-label">Nuevos clientes (Hoy)</p>
          <h3 class="metric-value">{{ newClientsToday }}</h3>
        </div>
      </Card>

      <Card class="metric-card">
        <div class="metric-icon bg-warning-soft text-warning">
          <Bell :size="24" />
        </div>
        <div class="metric-content">
          <p class="metric-label">Alertas pendientes</p>
          <h3 class="metric-value">{{ activeAlerts.length }}</h3>
        </div>
      </Card>
    </div>

    <div class="charts-grid">
      <Card class="chart-card">
         <h3 class="chart-title">Ingresos Mensuales Estimados</h3>
         <div class="chart-wrapper">
           <Line :data="chartDataIncome" :options="chartOptions" />
         </div>
      </Card>
      <Card class="chart-card">
         <h3 class="chart-title">Planes Favoritos</h3>
         <div class="chart-wrapper doughnut-wrap">
           <Doughnut :data="chartDataPlans" :options="chartOptionsDoughnut" />
         </div>
      </Card>
      <Card class="chart-card">
         <h3 class="chart-title">Distribución Entrenados</h3>
         <div class="chart-wrapper doughnut-wrap">
           <Doughnut :data="chartDataTrainer" :options="chartOptionsDoughnut" />
         </div>
      </Card>
    </div>

    <div class="bottom-grid">
      <div class="activity-section">
         <h2 class="section-title">
           <Activity class="icon-primary" :size="20"/> 
           Últimos Movimientos
         </h2>
         <Card class="activity-card">
            <div v-if="recentActivity.length > 0">
               <div v-for="(act, idx) in recentActivity" :key="idx" class="activity-item">
                  <div class="activity-dot" :class="act.type"></div>
                  <div class="activity-details">
                     <p><strong class="text-main">{{ act.clientName }}</strong> {{ act.action }}</p>
                     <span class="activity-time">{{ act.date }}</span>
                  </div>
               </div>
            </div>
            <div v-else>
              <p class="text-muted">No hay movimientos recientes.</p>
            </div>
         </Card>
      </div>

      <div class="alerts-section">
        <h2 class="section-title">
          <Bell class="icon-warning" :size="20"/> 
          Alertas y Notificaciones
        </h2>
        <div class="alert-list" v-if="activeAlerts.length > 0">
          <Card v-for="alert in activeAlerts" :key="alert.id" class="alert-item">
            <div class="alert-info">
              <span class="alert-badge" :class="alert.status === 'vencido' ? 'danger' : 'warning'">
                {{ alert.status === 'vencido' ? 'Suscripción vencida' : 'Suscripción por vencer' }}
              </span>
              <p><strong>{{ alert.clientName }}</strong> - Plan {{ alert.planName }} 
                ({{ alert.status === 'vencido' ? 'Venció' : 'Vence' }} el {{ alert.endDate }})
              </p>
            </div>
            <router-link to="/subscriptions">
              <button class="btn btn-outline" :class="alert.status === 'vencido' ? 'text-danger' : 'text-warning'">Ver</button>
            </router-link>
          </Card>
        </div>
        <div v-else>
          <p class="text-muted">No hay alertas activas en este momento.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { Users, Wallet, UserPlus, Bell, Eye, EyeOff, Activity } from 'lucide-vue-next'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { Line, Doughnut } from 'vue-chartjs'
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement)
import Card from '@/core/ui/Card.vue'
import { clientService, type Cliente } from '@/domains/clients/services/clientService'
import { mapClientToSubscription, type Subscription } from '@/domains/subscriptions/services/subscriptionService'
import { formatLocalDate } from '@/core/utils/date'

const clients = ref<Cliente[]>([])
const subscriptions = computed<Subscription[]>(() => clients.value.map(mapClientToSubscription))

let unsubscribe: (() => void) | null = null

onMounted(() => {
  unsubscribe = clientService.subscribeClients((data) => {
    clients.value = data
  })
})

onUnmounted(() => {
  unsubscribe?.()
})

const activeClientsCount = computed(() => clients.value.filter(c => c.estado === 'activo').length)

const isIncomeVisible = ref(false)

const estimatedIncome = computed(() => {
  return clients.value
    .filter(c => c.estado === 'activo')
    .reduce((acc, curr) => acc + Number(curr.precio || 0), 0)
    .toFixed(2)
})

const todayStr = formatLocalDate(new Date())
const newClientsToday = computed(() => {
  return clients.value.filter(c => c.fechaIngreso === todayStr).length
})

const activeAlerts = computed(() => {
  return subscriptions.value.filter(s => {
    const clientExists = clients.value.some(c => 
      c.id === s.clientId || `${c.nombres} ${c.apellidos}` === s.clientName
    )
    return s.status !== 'activo' && clientExists
  })
})

const chartOptions = { responsive: true, maintainAspectRatio: false }
const chartOptionsDoughnut = { responsive: true, maintainAspectRatio: false, cutout: '70%' }

const chartDataIncome = computed(() => {
  const monthsMap: Record<string, number> = {}
  const labels: string[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const monthKey = d.toISOString().substring(0, 7)
    monthsMap[monthKey] = 0
    labels.push(d.toLocaleString('es-ES', { month: 'short', year: 'numeric' }))
  }

  clients.value.forEach(c => {
    if (c.fechaIngreso && c.precio) {
      const mKey = c.fechaIngreso.substring(0, 7)
      if (monthsMap[mKey] !== undefined) {
         monthsMap[mKey] += Number(c.precio)
      }
    }
  })
  
  return {
    labels,
    datasets: [{
        label: 'Ingresos (S/.)',
        backgroundColor: '#2563eb',
        borderColor: '#2563eb',
        tension: 0.4,
        data: Object.values(monthsMap)
    }]
  }
})

const chartDataPlans = computed(() => {
  let diaria = 0
  let interdiaria = 0
  clients.value.forEach(c => {
      if (c.tipoSuscripcion === 'diaria') diaria++
      if (c.tipoSuscripcion === 'interdiaria') interdiaria++
  })
  return {
     labels: ['Diaria', 'Interdiaria'],
     datasets: [{
         backgroundColor: ['#059669', '#d97706'],
         data: [diaria, interdiaria]
     }]
  }
})

const chartDataTrainer = computed(() => {
  let con = 0
  let sin = 0
  clients.value.forEach(c => {
      if (c.tipoAsesoramiento === 'con_trainer') con++
      if (c.tipoAsesoramiento === 'sin_trainer') sin++
  })
  return {
     labels: ['Con Trainer', 'Sin Trainer'],
     datasets: [{
         backgroundColor: ['#4f46e5', '#94a3b8'],
         data: [con, sin]
     }]
  }
})

const recentActivity = computed(() => {
  const acts = clients.value.map(c => {
     const pricePart = Number(c.precio || 0).toFixed(2)
     const isRenew = c.esRenovacion
     
     let actionText = ''
     if (isRenew) {
         actionText = `renovó por ${c.duracionMeses} mes(es) (S/. ${pricePart})`
     } else {
         actionText = `se registró por ${c.duracionMeses} mes(es) (S/. ${pricePart})`
     }
     
     const hora = c.ultimaHoraActividad ? `a las ${c.ultimaHoraActividad}` : ''

     let sortTime = new Date(`${c.fechaIngreso}T00:00:00`).getTime()
     if (c.ultimaHoraActividad) {
        sortTime = new Date(`${c.fechaIngreso}T${c.ultimaHoraActividad}:00`).getTime()
     }

     return {
        clientName: `${c.nombres} ${c.apellidos}`,
        action: actionText,
        date: `${c.fechaIngreso} ${hora}`,
        type: isRenew ? 'warning' : 'success',
        sortTime
     }
  })
  acts.sort((a,b) => b.sortTime - a.sortTime)
  return acts.slice(0, 5)
})
</script>

<style scoped>
.page-header {
  margin-bottom: 32px;
}
.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 8px;
}
.page-subtitle {
  color: var(--text-muted);
  font-size: 15px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.bg-primary-soft { background-color: var(--primary-soft); }
.text-primary { color: var(--primary); }

.bg-green { background-color: #d1fae5; }
.text-green { color: #059669; }

.bg-blue { background-color: #dbeafe; }
.text-blue { color: #2563eb; }

.bg-warning-soft { background-color: rgba(245, 158, 11, 0.15); }
.text-warning { color: var(--warning); }

.toggle-visibility { background: none; border: none; padding: 0; margin-left: 8px; cursor: pointer; color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center; }
.toggle-visibility:hover { color: var(--text-main); }

.metric-content {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1;
}

.alerts-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-warning {
  color: var(--warning);
}

.alert-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-left: 4px solid var(--border-color);
}
.alert-item:nth-child(1), .alert-item:nth-child(2) {
  border-left-color: var(--warning);
}
.alert-item:nth-child(3) {
  border-left-color: var(--danger);
}

.alert-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.alert-info p {
  color: var(--text-main);
  font-size: 15px;
}
.alert-info strong {
  font-weight: 600;
}

.alert-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  width: max-content;
}

.alert-badge.warning {
  background-color: #fef3c7;
  color: #d97706;
}

.alert-badge.danger {
  background-color: #fee2e2;
  color: #dc2626;
}

.btn {
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  font-weight: 500;
  font-size: 14px;
  transition: var(--transition);
}

.btn-outline {
  border: 1px solid currentColor;
  background: transparent;
}
.btn-outline:hover {
  background-color: currentColor;
  color: var(--bg-white);
}

.text-warning {
  color: var(--warning);
}
.text-danger {
  color: var(--danger);
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}
.chart-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 16px;
}
.chart-wrapper {
  position: relative;
  height: 240px;
  width: 100%;
}
.doughnut-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
}

.bottom-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  gap: 32px;
}

.activity-card {
  padding: 16px 24px;
  min-height: 280px;
}
.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}
.activity-item:last-child { border-bottom: none; }
.activity-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-top: 6px;
}
.activity-dot.success { background-color: var(--primary); }
.activity-details p { color: var(--text-muted); font-size: 14px; margin: 0; }
.activity-time { font-size: 12px; color: var(--text-muted); font-style: italic; }

.icon-primary { color: var(--primary); }

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  .alert-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  .alert-item a {
    width: 100%;
  }
  .alert-item button {
    width: 100%;
    justify-content: center;
  }
}
</style>
