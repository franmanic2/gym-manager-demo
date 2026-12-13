<template>
  <div class="login-view">
    <div class="login-container">
      <div class="login-header">
        <img src="@/assets/brand-logo.svg" alt="Gym Manager Logo" class="login-logo" />
        <h1 class="logo-title">Gym<span class="text-primary">Manager</span></h1>
        <p class="subtitle">Versión demo con datos ficticios</p>
      </div>

      <div class="demo-credentials">
        <strong>Credenciales de la demo</strong>
        <span>Usuario: <code>{{ DEMO_USER }}</code> · Contraseña: <code>{{ DEMO_PASSWORD }}</code></span>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Usuario</label>
          <input
            type="text"
            id="username"
            v-model="username"
            placeholder="Usuario"
            autocomplete="username"
            required
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="password">Contraseña</label>
          <input
            type="password"
            id="password"
            v-model="password"
            placeholder="••••••••"
            autocomplete="current-password"
            required
            class="form-input"
          />
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <button type="submit" class="submit-btn">Entrar a la demo</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

// Autenticación local de la demo: no hay servidor, solo un par de credenciales públicas.
const DEMO_USER = 'demo'
const DEMO_PASSWORD = 'demo123'

const router = useRouter()
const username = ref(DEMO_USER)
const password = ref(DEMO_PASSWORD)
const errorMessage = ref('')

const handleLogin = () => {
  errorMessage.value = ''
  if (username.value.trim() === DEMO_USER && password.value === DEMO_PASSWORD) {
    localStorage.setItem('isAuthenticated', 'true')
    router.push('/dashboard')
  } else {
    errorMessage.value = `Usuario o contraseña incorrectos. Usa ${DEMO_USER} / ${DEMO_PASSWORD}.`
  }
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-color);
  padding: 20px;
}

.login-container {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  padding: 40px;
  width: 100%;
  max-width: 420px;
  border: 1px solid var(--border-color);
  animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  height: 96px;
  width: auto;
  object-fit: contain;
  margin: 0 auto 16px auto;
  display: block;
}

.logo-title {
  font-size: 32px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.5px;
  margin-bottom: 8px;
  margin-top: 0;
}

.text-primary {
  color: var(--primary);
}

.subtitle {
  color: var(--text-muted);
  font-size: 15px;
}

.demo-credentials {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px;
  margin-bottom: 24px;
  border-radius: var(--radius-md);
  background-color: var(--primary-soft);
  color: var(--text-main);
  font-size: 14px;
  text-align: center;
}

.demo-credentials code {
  font-weight: 700;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.error-message {
  color: var(--danger);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  padding: 8px;
  background-color: #fee2e2;
  border-radius: var(--radius-md);
  animation: fadeIn 0.3s ease;
}

.submit-btn {
  background-color: var(--primary);
  color: white;
  border: none;
  padding: 14px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.submit-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
