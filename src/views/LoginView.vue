<template>
  <div class="login-wrap">
    <div class="login-card">
      <div class="login-logo">
        <div class="logo-mark">Ar</div>
        <div>
          <div class="logo-name">Arc API</div>
          <div class="logo-sub">Admin Panel</div>
        </div>
      </div>

      <div class="login-title">Welcome back</div>
      <div class="login-sub">Sign in to your admin account</div>

      <div v-if="error" class="alert alert-error">⚠ {{ error }}</div>

      <div class="field">
        <label>Email</label>
        <input v-model="form.email" type="email" placeholder="admin@example.com" @keyup.enter="login" />
      </div>
      <div class="field">
        <label>Password</label>
        <input v-model="form.password" type="password" placeholder="••••••••" @keyup.enter="login" />
      </div>

      <button class="btn btn-primary btn-full" @click="login" :disabled="loading">
        <span v-if="loading" class="spinner"></span>
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const error = ref('')
const loading = ref(false)

async function login() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.email, form.password)
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
}

.login-card {
  width: 380px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 36px 32px;
  box-shadow: var(--shadow-md);
}

.login-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.logo-mark {
  width: 32px;
  height: 32px;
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

.login-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
}

.login-sub {
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 24px;
}
</style>
