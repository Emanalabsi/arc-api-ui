<template>
  <AppLayout title="Roles">
    <template #actions>
      <button class="btn btn-primary" @click="openCreate">+ New Role</button>
    </template>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Roles <span style="color:var(--muted);font-weight:400">({{ roles.length }})</span></div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Role</th>
            <th>Description</th>
            <th>Permissions</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in roles" :key="r.id">
            <td>
              <div style="font-weight:500">{{ r.display_name }}</div>
              <div style="font-family:'DM Mono',monospace;font-size:11px;color:var(--muted)">{{ r.name }}</div>
            </td>
            <td style="color:var(--muted);font-size:13px">{{ r.description || '—' }}</td>
            <td>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                <span v-for="p in (r.permissions || [])" :key="p.id" class="badge badge-gray">{{ p.display_name
                }}</span>
                <span v-if="!(r.permissions || []).length" style="color:var(--muted);font-size:12px">None</span>
              </div>
            </td>
            <td>
              <div style="display:flex;gap:6px">
                <button class="btn btn-ghost" style="padding:5px 10px;font-size:12px" @click="openEdit(r)">Edit</button>
                <button class="btn btn-danger" style="padding:5px 10px;font-size:12px"
                  @click="deleteRole(r)">Delete</button>
              </div>
            </td>
          </tr>
          <tr v-if="!roles.length">
            <td colspan="4">
              <div class="empty">
                <div class="empty-icon">🛡</div>
                <div class="empty-text">No roles defined</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create/Edit Role Modal -->
    <AppModal v-model="showModal" :title="editing ? 'Edit Role' : 'New Role'">
      <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
      <div class="field"><label>Name (slug)</label><input v-model="form.name" placeholder="e.g. moderator"
          :disabled="!!editing" /></div>
      <div class="field"><label>Display Name</label><input v-model="form.display_name" placeholder="e.g. Moderator" />
      </div>
      <div class="field"><label>Description</label><input v-model="form.description"
          placeholder="What this role can do" />
      </div>
      <div class="field">
        <label>Permissions</label>
        <div class="perm-grid">
          <div v-for="p in permissions" :key="p.id" class="perm-item"
            :class="{ selected: form.permissions.includes(p.id) }" @click="togglePerm(p.id)">
            <div class="perm-check">{{ form.permissions.includes(p.id) ? '✓' : '' }}</div>
            {{ p.display_name }}
          </div>
        </div>
      </div>
      <template #footer>
        <button class="btn btn-ghost" @click="showModal = false">Cancel</button>
        <button class="btn btn-primary" @click="saveRole" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          {{ editing ? 'Save Changes' : 'Create Role' }}
        </button>
      </template>
    </AppModal>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import AppModal from '../components/AppModal.vue'
import api from '../api'

const roles = ref([])
const permissions = ref([])
const showModal = ref(false)
const editing = ref(null)
const loading = ref(false)
const modalError = ref('')
const form = ref({ name: '', display_name: '', description: '', permissions: [] })

function openCreate() {
  editing.value = null
  form.value = { name: '', display_name: '', description: '', permissions: [] }
  modalError.value = ''
  showModal.value = true
}

function openEdit(r) {
  editing.value = r
  form.value = { name: r.name, display_name: r.display_name, description: r.description || '', permissions: (r.permissions || []).map(p => p.id) }
  modalError.value = ''
  showModal.value = true
}

function togglePerm(id) {
  const i = form.value.permissions.indexOf(id)
  i >= 0 ? form.value.permissions.splice(i, 1) : form.value.permissions.push(id)
}

async function loadData() {
  try {
    const [rolesRes, permsRes] = await Promise.all([
      api.get('/admin/roles'),
      api.get('/admin/permissions'),
    ])
    roles.value = rolesRes.data.roles || []
    permissions.value = permsRes.data.permissions || []
  } catch (e) { }
}

async function saveRole() {
  loading.value = true
  modalError.value = ''
  try {
    if (editing.value) {
      await api.put(`/admin/roles/${editing.value.id}`, form.value)
    } else {
      await api.post('/admin/roles', form.value)
    }
    await loadData()
    showModal.value = false
  } catch (e) {
    modalError.value = e.response?.data?.message || 'Failed'
  } finally { loading.value = false }
}

async function deleteRole(r) {
  if (!confirm(`Delete role "${r.display_name}"?`)) return
  try { await api.delete(`/admin/roles/${r.id}`); await loadData() } catch (e) { }
}

onMounted(loadData)
</script>

<style scoped>
.perm-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.perm-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 7px;
  cursor: pointer;
  transition: all .15s;
  font-size: 13px;
}

.perm-item.selected {
  border-color: var(--accent);
  background: var(--accent-lt);
  color: var(--accent);
}

.perm-check {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  border: 1.5px solid currentColor;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
}
</style>
