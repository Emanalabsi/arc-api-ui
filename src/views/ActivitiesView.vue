<template>
  <AppLayout title="Suspicious Activities">
    <div class="card">
      <div class="card-header">
        <div class="card-title">
          Flagged Activities
          <span style="color:var(--muted);font-weight:400">({{ activities.length }})</span>
        </div>
        <button class="btn btn-ghost" @click="loadData">↻ Refresh</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>IP Address</th>
            <th>Location</th>
            <th>Device</th>
            <th>Time</th>
            <th>Alert</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in activities" :key="a.id">
            <td>
              <div style="font-weight:500">{{ a.user?.name }}</div>
              <div style="font-size:11px;color:var(--muted)">{{ a.user?.email }}</div>
            </td>
            <td style="font-family:'DM Mono',monospace;font-size:12px;color:var(--muted)">{{ a.ip_address }}</td>
            <td style="font-size:13px">
              {{ a.country }}
              <span v-if="a.city" style="color:var(--muted);font-size:12px">, {{ a.city }}</span>
            </td>
            <td
              style="font-size:12px;color:var(--muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
              {{ a.device || '—' }}
            </td>
            <td style="color:var(--muted);font-size:12px">{{ formatDate(a.created_at) }}</td>
            <td>
              <div v-if="a.alert">
                <span class="badge" :class="severityClass(a.alert.severity)">{{ a.alert.severity }}</span>
                <div style="font-size:11px;color:var(--muted);margin-top:3px;max-width:180px">{{ a.alert.reason }}</div>
              </div>
              <span v-else style="color:var(--muted);font-size:12px">—</span>
            </td>
          </tr>
          <tr v-if="!activities.length">
            <td colspan="6">
              <div class="empty">
                <div class="empty-icon">✅</div>
                <div class="empty-text">No suspicious activities detected</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import api from '../api'

const activities = ref([])

function severityClass(s) {
  return { low: 'badge-yellow', medium: 'badge-yellow', high: 'badge-red' }[s] || 'badge-gray'
}

function formatDate(d) {
  return d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'
}

async function loadData() {
  try {
    const res = await api.get('/admin/activities/suspicious')
    activities.value = res.data.activities || []
  } catch { /* ignore */ }
}

onMounted(loadData)
</script>
