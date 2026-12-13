<template>
  <div class="settings-view">
    <header class="page-header">
      <h1 class="page-title">Configuración</h1>
      <p class="page-subtitle">Ajustes generales del sistema del gimnasio.</p>
    </header>

    <div class="settings-grid">
      <section class="settings-section">
        <h2 class="section-title">Precios Base</h2>
        <Card class="settings-card">
          <div class="form-group">
            <label>Plan Diario (S/.)</label>
            <input type="number" value="10.00" class="form-input" />
          </div>
          <div class="form-group">
            <label>Plan Interdiario (S/.)</label>
            <input type="number" value="50.00" class="form-input" />
          </div>
          <div class="form-group mt-4">
            <Button variant="primary">Guardar Precios</Button>
          </div>
        </Card>
      </section>

      <section class="settings-section">
        <h2 class="section-title">Personalización</h2>
        <Card class="settings-card">
          <div class="form-group">
            <label>Nombre del Gimnasio</label>
            <input type="text" value="Gym Manager" class="form-input" />
          </div>
          <div class="form-group">
            <label>Mensaje de Bienvenida en Recibos</label>
            <textarea class="form-input" rows="3">¡Gracias por entrenar con nosotros!</textarea>
          </div>
          <div class="form-group mt-4">
            <Button variant="primary">Guardar Perfil</Button>
          </div>
        </Card>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import Card from '@/core/ui/Card.vue'
import Button from '@/core/ui/Button.vue'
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

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 32px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-main);
}

.settings-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  padding: 10px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  font-size: 14px;
  color: var(--text-main);
  background-color: var(--bg-white);
  transition: var(--transition);
  resize: vertical;
}

.form-input:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.mt-4 {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  .form-group button {
    width: 100%;
    justify-content: center;
  }
}
</style>
