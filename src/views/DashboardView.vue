<template>
  <AppLayout title="Dashboard">
    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-value">{{ stats.users }}</div>
        <div class="stat-sub">Registered accounts</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Verified</div>
        <div class="stat-value" style="color:var(--success)">{{ stats.verified }}</div>
        <div class="stat-sub">Email confirmed</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Alerts</div>
        <div class="stat-value" style="color:var(--danger)">{{ stats.alerts }}</div>
        <div class="stat-sub">Needs attention</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Suspicious</div>
        <div class="stat-value" style="color:var(--warn)">{{ stats.suspicious }}</div>
        <div class="stat-sub">Flagged activities</div>
      </div>
    </div>

    <!-- Recent Users -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Recent Users</div>
        <router-link to="/users" class="btn btn-ghost">View all →</router-link>
      </div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Status</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in recentUsers" :key="u.id">
            <td>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="avatar" style="width:26px;height:26px;font-size:11px">
                  {{ u.name[0].toUpperCase() }}
                </div>
                {{ u.name }}
              </div>
            </td>
            <td style="color:var(--muted);font-family:'DM Mono',monospace;font-size:12px">{{ u.email }}</td>
            <td>
              <span class="badge" :class="u.email_verified_at ? 'badge-green' : 'badge-yellow'">
                {{ u.email_verified_at ? '✓ Verified' : '○ Pending' }}
              </span>
            </td>
            <td style="color:var(--muted);font-size:12px">{{ formatDate(u.created_at) }}</td>
          </tr>
          <tr v-if="!recentUsers.length">
            <td colspan="4">
              <div class="empty">
                <div class="empty-icon">👤</div>
                <div class="empty-text">No users yet</div>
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

const users = ref([])
const alertCount = ref(0)
const suspicious = ref(0)

const recentUsers = computed(() =>
  [...users.value]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)
)

const stats = computed(() => ({
  users: users.value.length,
  verified: users.value.filter(u => u.email_verified_at).length,
  alerts: alertCount.value,
  suspicious: suspicious.value,
}))

function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
}

onMounted(async () => {
  try {
    const [usersRes, alertsRes, suspiciousRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/alerts/active'),
      api.get('/admin/activities/suspicious'),
    ])
    users.value = usersRes.data.users || []
    alertCount.value = alertsRes.data.count || 0
    suspicious.value = suspiciousRes.data.activities?.length || 0
  } catch (e) { }
})
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 20px;
}

.stat-label {
  font-size: 11px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: .5px;
  font-weight: 500;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 26px;
  font-weight: 600;
  font-family: 'DM Mono', monospace;
}

.stat-sub {
  font-size: 11px;
  color: var(--muted);
  margin-top: 4px;
}
</style>
