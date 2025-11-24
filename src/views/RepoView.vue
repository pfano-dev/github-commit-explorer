<template>
  <div class="repo-view">
    <div v-if="store.error" class="error-banner">
      <p>{{ store.error }}</p>
      <router-link to="/" class="back-link">← Back to Home</router-link>
    </div>

    <div v-else-if="store.loading && store.repositories.length === 0" class="loading">
      <p>Loading repositories...</p>
    </div>

    <div v-else>
      <div class="header">
        <h2>{{ username }}'s Repositories</h2>
        <router-link to="/" class="back-link">← Back to Home</router-link>
      </div>

      <!-- Repositories List -->
      <div v-if="store.repositories.length === 0" class="empty-state">
        <p>No public repositories found for this user.</p>
      </div>

      <div v-else class="repositories">
        <div
          v-for="repo in store.repositories"
          :key="repo.id"
          class="repo-card"
          :class="{ active: store.selectedRepo === repo.name }"
          @click="selectRepo(repo.name)"
        >
          <h3>{{ repo.name }}</h3>
          <p v-if="repo.description" class="description">
            {{ repo.description }}
          </p>
          <p v-else class="description no-description">No description</p>
        </div>
      </div>

      <!-- Commits Section -->
      <div v-if="store.selectedRepo" class="commits-section">
        <div class="commits-header">
          <h3>Commits for {{ store.selectedRepo }}</h3>
          <div class="controls">
            <select
              v-model="localSortOrder"
              @change="handleSortChange"
              class="sort-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div v-if="store.loading && store.commits.length === 0" class="loading">
          <p>Loading commits...</p>
        </div>

        <div v-else-if="store.commits.length === 0" class="empty-state">
          <p>No commits found for this repository.</p>
        </div>

        <div v-else class="commits">
          <div
            v-for="commit in store.paginatedCommits"
            :key="commit.sha"
            class="commit-card"
          >
            <div class="commit-header">
              <div class="commit-info">
                <h4 class="commit-message">
                  {{ commit.commit.message.split('\n')[0] }}
                </h4>
                <p class="commit-meta">
                  <span class="author">
                    {{ commit.author?.login || commit.commit.author.name }}
                  </span>
                  <span class="date">
                    {{ formatDate(commit.commit.author.date) }}
                  </span>
                </p>
              </div>
              <div class="commit-actions">
                <button
                  @click="store.toggleFavorite(commit)"
                  :class="['favorite-btn', { active: store.isFavorite(commit.sha) }]"
                  :title="store.isFavorite(commit.sha) ? 'Remove from favorites' : 'Add to favorites'"
                >
                  {{ store.isFavorite(commit.sha) ? '★' : '☆' }}
                </button>
                <button
                  @click="viewCommitDetails(commit.sha)"
                  class="details-btn"
                >
                  View Details
                </button>
              </div>
            </div>
            <a
              :href="commit.html_url"
              target="_blank"
              rel="noopener noreferrer"
              class="commit-link"
            >
              View on GitHub →
            </a>
          </div>

          <button
            v-if="store.hasMoreCommits"
            @click="store.loadMoreCommits"
            class="load-more-btn"
          >
            Load More Commits
          </button>
        </div>
      </div>

      <!-- Favorites Section -->
      <div v-if="store.favoriteCommits.length > 0" class="favorites-section">
        <h3>Favorite Commits</h3>
        <div class="favorites">
          <div
            v-for="favorite in store.favoriteCommits"
            :key="favorite.sha"
            class="favorite-card"
          >
            <div class="favorite-info">
              <h4>{{ favorite.message.split('\n')[0] }}</h4>
              <p>
                <span class="repo-name">{{ favorite.repoName }}</span> •
                <span class="author">{{ favorite.author }}</span> •
                <span class="date">{{ formatDate(favorite.date) }}</span>
              </p>
            </div>
            <div class="favorite-actions">
              <button
                @click="store.removeFavorite(favorite.sha)"
                class="remove-btn"
              >
                Remove
              </button>
              <a
                :href="favorite.html_url"
                target="_blank"
                rel="noopener noreferrer"
                class="external-link"
              >
                View on GitHub →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Commit Details Modal -->
    <div
      v-if="showDetails && store.commitDetails"
      class="modal-overlay"
      @click="closeDetails"
    >
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Commit Details</h3>
          <button @click="closeDetails" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="commit-details-info">
            <p class="commit-message-full">
              {{ store.commitDetails.commit.message }}
            </p>
            <div class="commit-stats">
              <div class="stat">
                <span class="stat-label">Additions:</span>
                <span class="stat-value additions">
                  +{{ store.commitDetails.stats.additions }}
                </span>
              </div>
              <div class="stat">
                <span class="stat-label">Deletions:</span>
                <span class="stat-value deletions">
                  -{{ store.commitDetails.stats.deletions }}
                </span>
              </div>
              <div class="stat">
                <span class="stat-label">Total Changes:</span>
                <span class="stat-value">
                  {{ store.commitDetails.stats.total }}
                </span>
              </div>
              <div class="stat">
                <span class="stat-label">Files Changed:</span>
                <span class="stat-value">
                  {{ store.commitDetails.files.length }}
                </span>
              </div>
            </div>
          </div>
          <div class="files-changed">
            <h4>Files Changed</h4>
            <div class="files-list">
              <div
                v-for="file in store.commitDetails.files"
                :key="file.filename"
                class="file-item"
              >
                <div class="file-header">
                  <span class="file-name">{{ file.filename }}</span>
                  <span
                    class="file-status"
                    :class="file.status"
                  >
                    {{ file.status }}
                  </span>
                </div>
                <div class="file-stats">
                  <span class="additions">+{{ file.additions }}</span>
                  <span class="deletions">-{{ file.deletions }}</span>
                  <span class="changes">{{ file.changes }} changes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <a
            :href="store.commitDetails.html_url"
            target="_blank"
            rel="noopener noreferrer"
            class="external-link"
          >
            View Full Commit on GitHub →
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGithubStore } from '../stores/github'
import type { SortOrder } from '../types'

const route = useRoute()
const store = useGithubStore()

const username = ref<string>(route.params.username as string)
const localSortOrder = ref<SortOrder>(store.sortOrder)
const showDetails = ref(false)

/**
 * Format date to readable string
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * Select a repository and fetch its commits
 */
const selectRepo = async (repoName: string) => {
  if (store.selectedRepo === repoName) {
    return // Already selected
  }
  await store.fetchCommits(username.value, repoName)
}

/**
 * Handle sort order change
 */
const handleSortChange = () => {
  store.setSortOrder(localSortOrder.value)
}

/**
 * View commit details
 */
const viewCommitDetails = async (sha: string) => {
  showDetails.value = true
  await store.fetchCommitDetails(username.value, store.selectedRepo, sha)
}

/**
 * Close commit details modal
 */
const closeDetails = () => {
  showDetails.value = false
  store.clearCommitDetails()
}

// Watch for route changes
watch(
  () => route.params.username,
  async (newUsername) => {
    if (newUsername && typeof newUsername === 'string') {
      username.value = newUsername
      await store.fetchRepositories(newUsername)
    }
  }
)

onMounted(async () => {
  // Fetch repositories when component mounts
  if (username.value) {
    await store.fetchRepositories(username.value)
  }
})
</script>

<style scoped>
.repo-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.header h2 {
  color: #24292e;
}

.back-link {
  color: #0366d6;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.back-link:hover {
  color: #0256cc;
  text-decoration: underline;
}

.error-banner {
  background-color: #ffeaea;
  border: 1px solid #d73a49;
  border-radius: 6px;
  padding: 1rem;
  color: #d73a49;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #586069;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #586069;
}

.repositories {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.repo-card {
  background: white;
  border: 2px solid #e1e4e8;
  border-radius: 6px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.repo-card:hover {
  border-color: #0366d6;
  box-shadow: 0 2px 8px rgba(3, 102, 214, 0.1);
}

.repo-card.active {
  border-color: #0366d6;
  background-color: #f0f8ff;
}

.repo-card h3 {
  margin: 0 0 0.5rem 0;
  color: #0366d6;
  font-size: 1.125rem;
}

.description {
  color: #586069;
  font-size: 0.875rem;
  margin: 0;
}

.description.no-description {
  font-style: italic;
  color: #959da5;
}

.commits-section {
  margin-top: 2rem;
}

.commits-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.commits-header h3 {
  color: #24292e;
}

.sort-select {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background: white;
}

.commits {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.commit-card {
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 1.5rem;
}

.commit-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.commit-info {
  flex: 1;
}

.commit-message {
  margin: 0 0 0.5rem 0;
  color: #24292e;
  font-size: 1rem;
  font-weight: 600;
}

.commit-meta {
  display: flex;
  gap: 1rem;
  color: #586069;
  font-size: 0.875rem;
  margin: 0;
}

.author {
  font-weight: 500;
}

.commit-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.favorite-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #d1d5db;
  padding: 0.25rem;
  transition: color 0.2s;
}

.favorite-btn:hover {
  color: #fbbf24;
}

.favorite-btn.active {
  color: #fbbf24;
}

.details-btn {
  padding: 0.5rem 1rem;
  background-color: #0366d6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.details-btn:hover {
  background-color: #0256cc;
}

.commit-link {
  color: #0366d6;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.commit-link:hover {
  color: #0256cc;
  text-decoration: underline;
}

.load-more-btn {
  padding: 0.75rem 1.5rem;
  background-color: #f6f8fa;
  color: #24292e;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 0.2s;
  margin-top: 1rem;
}

.load-more-btn:hover {
  background-color: #e1e4e8;
}

.favorites-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #e1e4e8;
}

.favorites-section h3 {
  color: #24292e;
  margin-bottom: 1rem;
}

.favorites {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.favorite-card {
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.favorite-info {
  flex: 1;
}

.favorite-info h4 {
  margin: 0 0 0.5rem 0;
  color: #24292e;
  font-size: 1rem;
}

.favorite-info p {
  margin: 0;
  color: #586069;
  font-size: 0.875rem;
}

.repo-name {
  font-weight: 600;
  color: #0366d6;
}

.favorite-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.remove-btn {
  padding: 0.5rem 1rem;
  background-color: #d73a49;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 0.2s;
}

.remove-btn:hover {
  background-color: #b31d2a;
}

.external-link {
  color: #0366d6;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.external-link:hover {
  color: #0256cc;
  text-decoration: underline;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 8px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e1e4e8;
}

.modal-header h3 {
  margin: 0;
  color: #24292e;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  color: #586069;
  cursor: pointer;
  padding: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #24292e;
}

.modal-body {
  padding: 1.5rem;
}

.commit-details-info {
  margin-bottom: 2rem;
}

.commit-message-full {
  color: #24292e;
  font-size: 1.125rem;
  margin-bottom: 1rem;
  white-space: pre-wrap;
}

.commit-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  color: #586069;
  font-size: 0.875rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: #24292e;
}

.stat-value.additions {
  color: #28a745;
}

.stat-value.deletions {
  color: #d73a49;
}

.files-changed h4 {
  color: #24292e;
  margin-bottom: 1rem;
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.file-item {
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 1rem;
}

.file-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.file-name {
  font-weight: 500;
  color: #24292e;
  font-size: 0.875rem;
}

.file-status {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.file-status.added {
  background-color: #d4edda;
  color: #155724;
}

.file-status.removed {
  background-color: #f8d7da;
  color: #721c24;
}

.file-status.modified {
  background-color: #fff3cd;
  color: #856404;
}

.file-status.renamed {
  background-color: #d1ecf1;
  color: #0c5460;
}

.file-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
}

.file-stats .additions {
  color: #28a745;
}

.file-stats .deletions {
  color: #d73a49;
}

.file-stats .changes {
  color: #586069;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #e1e4e8;
  text-align: center;
}
</style>


