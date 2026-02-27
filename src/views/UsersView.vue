<template>
  <AppLayout title="Users">
    <template #actions>
      <button class="btn btn-primary" @click="openCreate">+ New User</button>
    </template>

    <div class="card">
      <div class="card-header">
        <div class="card-title">
          All Users
          <span style="color:var(--muted);font-weight:400">({{ filtered.length }})</span>
        </div>
        <input v-model="search" placeholder="Search users…"
          style="width:220px;padding:7px 12px;border:1px solid var(--border);border-radius:var(--radius);font-family:inherit;font-size:13px;outline:none;background:var(--bg)" />
      </div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Roles</th>
            <th>Status</th>
            <th>Joined</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in filtered" :key="u.id">
            <td>
              <div style="display:flex;align-items:center;gap:8px">
                <div class="avatar" style="width:28px;height:28px;font-size:12px">
                  {{ u.name[0].toUpperCase() }}
                </div>
                <span style="font-weight:500">{{ u.name }}</span>
              </div>
            </td>
            <td style="color:var(--muted);font-family:'DM Mono',monospace;font-size:12px">
              {{ u.email }}
            </td>
            <td>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                <span v-for="r in (u.roles || [])" :key="r.id" class="badge badge-blue">
                  {{ r.display_name }}
                </span>
                <span v-if="!(u.roles || []).length" style="color:var(--muted);font-size:12px">—</span>
              </div>
            </td>
            <td>
              <span class="badge" :class="u.email_verified_at ? 'badge-green' : 'badge-yellow'">
                {{ u.email_verified_at ? '✓ Verified' : '○ Pending' }}
              </span>
            </td>
            <td style="color:var(--muted);font-size:12px">{{ formatDate(u.created_at) }}</td>
            <td>
              <div style="display:flex;gap:6px">
                <button class="btn btn-ghost" style="padding:5px 10px;font-size:12px" @click="openAssign(u)">
                  Role
                </button>
                <button class="btn btn-danger" style="padding:5px 10px;font-size:12px" @click="deleteUser(u)">
                  Delete
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!filtered.length">
            <td colspan="6">
              <div class="empty">
                <div class="empty-icon">👤</div>
                <div class="empty-text">No users found</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create User Modal -->
    <AppModal v-model="showCreate" title="New User">
      <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
      <div class="field">
        <label>Name</label>
        <input v-model="form.name" placeholder="Full name" />
      </div>
      <div class="field">
        <label>Email</label>
        <input v-model="form.email" type="email" placeholder="email@example.com" />
      </div>
      <div class="field">
        <label>Password</label>
        <input v-model="form.password" type="password" placeholder="Min 8 characters" />
      </div>
      <div class="field">
        <label>Confirm Password</label>
        <input v-model="form.password_confirmation" type="password" placeholder="Repeat password" />
      </div>
      <template #footer>
        <button class="btn btn-ghost" @click="showCreate = false">Cancel</button>
        <button class="btn btn-primary" @click="createUser" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          Create User
        </button>
      </template>
    </AppModal>

    <!-- Assign Role Modal -->
    <AppModal v-model="showAssign" :title="`Assign Role — ${selectedUser?.name}`">
      <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
      <div class="field">
        <label>Select Role</label>
        <select v-model="selectedRole">
          <option value="">— choose a role —</option>
          <option v-for="r in roles" :key="r.id" :value="r.name">{{ r.display_name }}</option>
        </select>
      </div>
      <template #footer>
        <button class="btn btn-ghost" @click="showAssign = false">Cancel</button>
        <button class="btn btn-primary" @click="assignRole" :disabled="!selectedRole || loading">
          <span v-if="loading" class="spinner"></span>
          Assign Role
        </button>
      </template>
    </AppModal>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import AppModal from '../components/AppModal.vue'
import api from '../api'

const users = ref([])
const roles = ref([])
const search = ref('')
const showCreate = ref(false)
const showAssign = ref(false)
const selectedUser = ref(null)
const selectedRole = ref('')
const loading = ref(false)
const modalError = ref('')
const form = ref({ name: '', email: '', password: '', password_confirmation: '' })

const filtered = computed(() =>
  users.value.filter(u =>
    !search.value ||
    u.name.toLowerCase().includes(search.value.toLowerCase()) ||
    u.email.toLowerCase().includes(search.value.toLowerCase())
  )
)

function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
}

function openCreate() {
  form.value = { name: '', email: '', password: '', password_confirmation: '' }
  modalError.value = ''
  showCreate.value = true
}

function openAssign(u) {
  selectedUser.value = u
  selectedRole.value = ''
  modalError.value = ''
  showAssign.value = true
}

async function loadData() {
  try {
    const [usersRes, rolesRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/roles'),
    ])
    users.value = usersRes.data.users || []
    roles.value = rolesRes.data.roles || []
  } catch (e) {
    console.error('Failed to load data:', e)
  }
}

async function createUser() {
  loading.value = true
  modalError.value = ''
  try {
    await api.post('/auth/register', form.value)
    await loadData()
    showCreate.value = false
  } catch (e) {
    modalError.value = e.response?.data?.errors
      ? Object.values(e.response.data.errors).flat().join(' ')
      : e.response?.data?.message || 'Failed'
  } finally { loading.value = false }
}

async function assignRole() {
  loading.value = true
  modalError.value = ''
  try {
    await api.post(`/admin/users/${selectedUser.value.id}/assign-role`, { role: selectedRole.value })
    await loadData()
    showAssign.value = false
  } catch (e) {
    modalError.value = e.response?.data?.message || 'Failed'
  } finally { loading.value = false }
}

async function deleteUser(u) {
  if (!confirm(`Delete user "${u.name}"?`)) return
  try {
    await api.delete(`/admin/users/${u.id}`)
    await loadData()
  } catch (e) {
    console.error('Failed to delete user:', e)
  }
}

onMounted(loadData)
</script>
