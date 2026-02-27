<template>
  <div class="shell">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="logo-mark">Ar</div>
        <div>
          <div class="logo-name">Arc API</div>
          <div class="logo-sub">Admin Panel</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">Main</div>
        <router-link to="/dashboard" class="nav-item">
          <span class="nav-icon">⊞</span> Dashboard
        </router-link>

        <div class="nav-section">Management</div>
        <router-link to="/users" class="nav-item">
          <span class="nav-icon">👤</span> Users
        </router-link>
        <router-link to="/roles" class="nav-item">
          <span class="nav-icon">🛡</span> Roles
        </router-link>
        <router-link to="/permissions" class="nav-item">
          <span class="nav-icon">🔑</span> Permissions
        </router-link>

        <div class="nav-section">Security</div>
        <router-link to="/alerts" class="nav-item">
          <span class="nav-icon">🚨</span> AI Alerts
          <span v-if="alertCount > 0" class="alert-badge">{{ alertCount }}</span>
        </router-link>
        <router-link to="/activities" class="nav-item">
          <span class="nav-icon">📋</span> Activities
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="user-chip" @click="handleLogout">
          <div class="avatar">{{ auth.user?.name?.[0]?.toUpperCase() }}</div>
          <div class="user-info">
            <div class="user-name">{{ auth.user?.name }}</div>
            <div class="user-role">Sign out</div>
          </div>
          <span style="color:var(--muted)">→</span>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="main">
      <div class="topbar">
        <div class="page-title">{{ title }}</div>
        <div class="topbar-actions">
          <slot name="actions" />
        </div>
      </div>
      <div class="content">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../api'

defineProps({ title: String })

const auth = useAuthStore()
const router = useRouter()
const alertCount = ref(0)

async function loadAlertCount() {
  try {
    const res = await api.get('/admin/alerts/active')
    alertCount.value = res.data.count || 0
  } catch (e) { }
}

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}

onMounted(loadAlertCount)
</script>

<style scoped>
.shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  padding: 22px 20px 18px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--text);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
}

.logo-name {
  font-size: 15px;
  font-weight: 600;
}

.logo-sub {
  font-size: 10px;
  color: var(--muted);
  letter-spacing: .5px;
  text-transform: uppercase;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-section {
  font-size: 10px;
  color: var(--muted);
  letter-spacing: .8px;
  text-transform: uppercase;
  padding: 14px 10px 6px;
  font-weight: 500;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 7px;
  cursor: pointer;
  color: var(--muted);
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
  transition: all .15s;
}

.nav-item:hover {
  background: var(--bg);
  color: var(--text);
}

.nav-item.router-link-active {
  background: var(--accent-lt);
  color: var(--accent);
}

.nav-icon {
  font-size: 15px;
  width: 18px;
  text-align: center;
}

.alert-badge {
  margin-left: auto;
  background: var(--danger);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
}

.sidebar-footer {
  padding: 14px 10px;
  border-top: 1px solid var(--border);
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 7px;
  cursor: pointer;
  transition: background .15s;
}

.user-chip:hover {
  background: var(--bg);
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 11px;
  color: var(--muted);
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.topbar {
  height: 56px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.page-title {
  font-size: 15px;
  font-weight: 600;
}

.topbar-actions {
  display: flex;
  gap: 8px;
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}
</style>
