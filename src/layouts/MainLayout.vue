<template>
  <div class="app-layout">
    <div class="mobile-header">
       <button class="menu-btn" @click="isMobileMenuOpen = !isMobileMenuOpen">
         <Menu v-if="!isMobileMenuOpen" :size="24" />
         <X v-else :size="24" />
       </button>
       <div class="logo mobile-logo">
         <img src="@/assets/brand-logo.svg" alt="Gym Manager Logo" class="brand-logo" />
         <h2 class="logo-text">Gym<span class="text-primary">Manager</span></h2>
       </div>
    </div>

    <div v-if="isMobileMenuOpen" class="mobile-overlay" @click="isMobileMenuOpen = false"></div>

    <aside class="sidebar" :class="{ 'is-open': isMobileMenuOpen }">
      <div class="sidebar-header">
        <div class="logo">
          <img src="@/assets/brand-logo.svg" alt="Gym Manager Logo" class="brand-logo" />
          <h2 class="logo-text">Gym<span class="text-primary">Manager</span></h2>
        </div>
      </div>
      
      <nav class="sidebar-nav">
        <router-link to="/dashboard" class="nav-item" @click="isMobileMenuOpen = false">
          <LayoutDashboard class="nav-icon" :size="20" />
          <span>Dashboard</span>
        </router-link>
        
        <router-link to="/clients" class="nav-item" @click="isMobileMenuOpen = false">
          <Users class="nav-icon" :size="20" />
          <span>Clientes</span>
        </router-link>

        <router-link to="/clients/new" class="nav-item" @click="isMobileMenuOpen = false">
          <UserPlus class="nav-icon" :size="20" />
          <span>Registrar cliente</span>
        </router-link>
        
        <router-link to="/subscriptions" class="nav-item" @click="isMobileMenuOpen = false">
          <CalendarDays class="nav-icon" :size="20" />
          <span>Suscripciones</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <button @click="toggleDarkMode" class="nav-item theme-btn">
          <Moon v-if="!isDarkMode" class="nav-icon" :size="20" />
          <Sun v-else class="nav-icon" :size="20" />
          <span>{{ isDarkMode ? 'Modo Claro' : 'Modo Oscuro' }}</span>
        </button>

        <router-link to="/settings" class="nav-item" @click="isMobileMenuOpen = false">
          <Settings class="nav-icon" :size="20" />
          <span>Configuración</span>
        </router-link>

        <button @click="handleLogout" class="nav-item logout-btn">
          <LogOut class="nav-icon" :size="20" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>

    <main class="main-content">
      <DemoBanner />
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { LayoutDashboard, Users, UserPlus, CalendarDays, Settings, LogOut, Moon, Sun, Menu, X } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import DemoBanner from '@/demo/DemoBanner.vue'

const router = useRouter()

const isDarkMode = ref(false)
const isMobileMenuOpen = ref(false)

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value
  if (isDarkMode.value) {
    document.body.classList.add('dark-theme')
    localStorage.setItem('theme', 'dark')
  } else {
    document.body.classList.remove('dark-theme')
    localStorage.setItem('theme', 'light')
  }
}

onMounted(() => {
  if (localStorage.getItem('theme') === 'dark') {
    isDarkMode.value = true
    document.body.classList.add('dark-theme')
  }
})

const handleLogout = () => {
  localStorage.removeItem('isAuthenticated')
  router.push('/login')
}
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-color);
}

.sidebar {
  width: 260px;
  background-color: var(--bg-white);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  top: 0;
  left: 0;
  z-index: 10;
}

.sidebar-header {
  padding: 24px;
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-logo {
  height: 40px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.5px;
  margin: 0;
}

.text-primary {
  color: var(--primary);
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0 16px;
  gap: 8px;
  margin-top: 16px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  color: var(--text-muted);
  font-weight: 500;
  transition: var(--transition);
}

.nav-item:hover {
  background-color: var(--primary-soft);
  color: var(--primary);
}

.nav-item.router-link-active {
  background-color: var(--primary-soft);
  color: var(--primary);
}

.nav-icon {
  flex-shrink: 0;
}

.sidebar-footer {
  padding: 16px;
}

.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 32px;
  max-width: 1400px;
}

.logout-btn {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 15px; /* Adjusting directly since inherit from nav-item handles it, but just in case */
  margin-top: 8px;
}

.logout-btn:hover {
  color: var(--danger) !important;
  background-color: #fee2e2 !important;
}

.theme-btn {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  margin-bottom: 8px;
}

.mobile-header {
  display: none;
}

.mobile-overlay {
  display: none;
}

@media (max-width: 768px) {
  .mobile-header {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    background: var(--bg-white);
    border-bottom: 1px solid var(--border-color);
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 20;
  }
  
  .menu-btn {
    color: var(--text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;
  }

  .mobile-logo {
    flex: 1;
    justify-content: flex-start;
  }

  .mobile-overlay {
    display: block;
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5);
    z-index: 25;
  }

  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    z-index: 30;
  }

  .sidebar.is-open {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
    padding: 16px;
    padding-top: 80px; 
  }
}
</style>
