<template>
  <AppLayout title="Permissions">
    <template #actions>
      <button class="btn btn-primary" @click="openCreate">+ New Permission</button>
    </template>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Permissions <span style="color:var(--muted);font-weight:400">({{ permissions.length
            }})</span></div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Permission</th>
            <th>Description</th>
            <th>Used By Roles</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in permissions" :key="p.id">
            <td>
              <div style="font-weight:500">{{ p.display_name }}</div>
              <div style="font-family:'DM Mono',monospace;font-size:11px;color:var(--muted)">{{ p.name }}</div>
            </td>
            <td style="color:var(--muted);font-size:13px">{{ p.description || '—' }}</td>
            <td>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                <span v-for="r in (p.roles || [])" :key="r.id" class="badge badge-blue">{{ r.display_name }}</span>
                <span v-if="!(p.roles || []).length" style="color:var(--muted);font-size:12px">None</span>
              </div>
            </td>
            <td>
              <button class="btn btn-danger" style="padding:5px 10px;font-size:12px"
                @click="deletePermission(p)">Delete</button>
            </td>
          </tr>
          <tr v-if="!permissions.length">
            <td colspan="4">
              <div class="empty">
                <div class="empty-icon">🔑</div>
                <div class="empty-text">No permissions defined</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create Permission Modal -->
    <AppModal v-model="showModal" title="New Permission">
      <div v-if="modalError" class="alert alert-error">{{ modalError }}</div>
      <div class="field"><label>Name (slug)</label><input v-model="form.name" placeholder="e.g. delete-users" /></div>
      <div class="field"><label>Display Name</label><input v-model="form.display_name"
          placeholder="e.g. Delete Users" />
      </div>
      <div class="field"><label>Description</label><input v-model="form.description"
          placeholder="What this permission allows" /></div>
      <template #footer>
        <button class="btn btn-ghost" @click="showModal = false">Cancel</button>
        <button class="btn btn-primary" @click="createPermission" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          Create Permission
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

const permissions = ref([])
const showModal = ref(false)
const loading = ref(false)
const modalError = ref('')
const form = ref({ name: '', display_name: '', description: '' })

function openCreate() {
  form.value = { name: '', display_name: '', description: '' }
  modalError.value = ''
  showModal.value = true
}

async function loadData() {
  try {
    const res = await api.get('/admin/permissions')
    permissions.value = res.data.permissions || []
  } catch { /* ignore */ }
}

async function createPermission() {
  loading.value = true
  modalError.value = ''
  try {
    await api.post('/admin/permissions', form.value)
    await loadData()
    showModal.value = false
  } catch (e) {
    modalError.value = e.response?.data?.message || 'Failed'
  } finally { loading.value = false }
}

async function deletePermission(p) {
  if (!confirm(`Delete permission "${p.display_name}"?`)) return
  try { await api.delete(`/admin/permissions/${p.id}`); await loadData() } catch { /* ignore */ }
}

onMounted(loadData)
</script>
