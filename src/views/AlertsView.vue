<template>
  <AppLayout title="AI Alerts">
    <template #actions>
      <button class="btn btn-ghost" @click="loadData">↻ Refresh</button>
    </template>

    <!-- Summary -->
    <div class="alerts-summary">
      <div class="summary-card" style="border-color:#fecaca;background:var(--danger-lt)">
        <div class="summary-value" style="color:var(--danger)">{{ activeAlerts.length }}</div>
        <div class="summary-label">Active Alerts</div>
      </div>
      <div class="summary-card" style="border-color:#fde68a;background:var(--warn-lt)">
        <div class="summary-value" style="color:var(--warn)">{{ mediumAlerts }}</div>
        <div class="summary-label">Medium Severity</div>
      </div>
      <div class="summary-card" style="border-color:#fecaca;background:var(--danger-lt)">
        <div class="summary-value" style="color:var(--danger)">{{ highAlerts }}</div>
        <div class="summary-label">High Severity</div>
      </div>
      <div class="summary-card" style="border-color:#bbf7d0;background:var(--success-lt)">
        <div class="summary-value" style="color:var(--success)">{{ dismissedAlerts.length }}</div>
        <div class="summary-label">Dismissed</div>
      </div>
    </div>

    <!-- Active Alerts -->
    <div class="card" style="margin-bottom:20px">
      <div class="card-header">
        <div class="card-title">🚨 Active Alerts</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Reason</th>
            <th>Severity</th>
            <th>IP</th>
            <th>Time</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in activeAlerts" :key="a.id">
            <td>
              <div style="font-weight:500">{{ a.user?.name }}</div>
              <div style="font-size:11px;color:var(--muted)">{{ a.user?.email }}</div>
            </td>
            <td style="font-size:13px;max-width:280px">{{ a.reason }}</td>
            <td>
              <span class="badge" :class="severityClass(a.severity)">{{ a.severity }}</span>
            </td>
            <td style="font-family:'DM Mono',monospace;font-size:12px;color:var(--muted)">
              {{ a.activity?.ip_address }}<br />
              <span style="font-size:11px">{{ a.activity?.country }}, {{ a.activity?.city }}</span>
            </td>
            <td style="color:var(--muted);font-size:12px">{{ formatDate(a.created_at) }}</td>
            <td>
              <button class="btn btn-success" style="padding:5px 10px;font-size:12px"
                @click="dismiss(a)">Dismiss</button>
            </td>
          </tr>
          <tr v-if="!activeAlerts.length">
            <td colspan="6">
              <div class="empty">
                <div class="empty-icon">✅</div>
                <div class="empty-text">No active alerts — all clear!</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Dismissed Alerts -->
    <div class="card">
      <div class="card-header">
        <div class="card-title" style="color:var(--muted)">Dismissed Alerts</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Reason</th>
            <th>Severity</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in dismissedAlerts" :key="a.id">
            <td style="color:var(--muted)">{{ a.user?.name }}</td>
            <td style="font-size:13px;color:var(--muted);max-width:280px">{{ a.reason }}</td>
            <td><span class="badge badge-gray">{{ a.severity }}</span></td>
            <td style="color:var(--muted);font-size:12px">{{ formatDate(a.created_at) }}</td>
          </tr>
          <tr v-if="!dismissedAlerts.length">
            <td colspan="4">
              <div class="empty">
                <div class="empty-icon">📋</div>
                <div class="empty-text">No dismissed alerts</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import api from '../api'

const alerts = ref([])

const activeAlerts = computed(() => alerts.value.filter(a => !a.dismissed))
const dismissedAlerts = computed(() => alerts.value.filter(a => a.dismissed))
const mediumAlerts = computed(() => activeAlerts.value.filter(a => a.severity === 'medium').length)
const highAlerts = computed(() => activeAlerts.value.filter(a => a.severity === 'high').length)

function severityClass(s) {
  return { low: 'badge-yellow', medium: 'badge-yellow', high: 'badge-red' }[s] || 'badge-gray'
}

function formatDate(d) {
  return d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'
}

async function loadData() {
  try {
    const res = await api.get('/admin/alerts')
    alerts.value = res.data.alerts || []
  } catch { /* ignore */ }
}

async function dismiss(a) {
  try {
    await api.post(`/admin/alerts/${a.id}/dismiss`)
    await loadData()
  } catch { /* ignore */ }
}

onMounted(loadData)
</script>

<style scoped>
.alerts-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 24px;
}

.summary-card {
  border: 1px solid;
  border-radius: var(--radius);
  padding: 16px 20px;
  text-align: center;
}

.summary-value {
  font-size: 28px;
  font-weight: 600;
  font-family: 'DM Mono', monospace;
}

.summary-label {
  font-size: 12px;
  color: var(--muted);
  margin-top: 4px;
}
</style>
