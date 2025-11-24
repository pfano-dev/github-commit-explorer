<template>
  <div class="home-view">
    <div class="card">
      <h2>Enter GitHub Username</h2>
      <form @submit.prevent="handleSubmit" class="form">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="e.g., octocat"
            :class="{ error: errors.username }"
            @blur="validateUsername"
            @input="clearError"
          />
          <span v-if="errors.username" class="error-message">
            {{ errors.username }}
          </span>
        </div>
        <button type="submit" :disabled="loading || !username.trim()">
          {{ loading ? 'Loading...' : 'Fetch Repositories' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGithubStore } from '../stores/github'

const router = useRouter()
const store = useGithubStore()

const username = ref('')
const errors = ref<{ username?: string }>({})
const loading = ref(false)

/**
 * Validate username input
 * Username must be non-empty and contain only alphanumeric characters and hyphens
 */
const validateUsername = () => {
  errors.value = {}
  const trimmed = username.value.trim()

  if (!trimmed) {
    errors.value.username = 'Username is required'
    return false
  }

  if (trimmed.length < 1) {
    errors.value.username = 'Username must be at least 1 character'
    return false
  }

  // GitHub usernames can contain alphanumeric characters and hyphens
  if (!/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(trimmed)) {
    errors.value.username =
      'Username can only contain alphanumeric characters and hyphens'
    return false
  }

  return true
}

/**
 * Clear error message when user starts typing
 */
const clearError = () => {
  if (errors.value.username) {
    errors.value = {}
  }
}

/**
 * Handle form submission
 * Validates username and navigates to repos page
 */
const handleSubmit = async () => {
  if (!validateUsername()) {
    return
  }

  loading.value = true
  const trimmedUsername = username.value.trim()

  try {
    await store.fetchRepositories(trimmedUsername)

    if (store.error) {
      // Error is already set in store, just show it
      loading.value = false
      return
    }

    // Navigate to repos page
    router.push(`/repos/${trimmedUsername}`)
  } catch (err) {
    console.error('Error fetching repositories:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Reset store when returning to home
  store.reset()
})
</script>

<style scoped>
.home-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.card {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 500px;
}

.card h2 {
  margin-bottom: 1.5rem;
  color: #24292e;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #24292e;
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #0366d6;
  box-shadow: 0 0 0 3px rgba(3, 102, 214, 0.1);
}

.form-group input.error {
  border-color: #d73a49;
}

.error-message {
  color: #d73a49;
  font-size: 0.875rem;
}

button {
  padding: 0.75rem 1.5rem;
  background-color: #0366d6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.2s;
}

button:hover:not(:disabled) {
  background-color: #0256cc;
}

button:disabled {
  background-color: #94a3b8;
  cursor: not-allowed;
}
</style>


