import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Repository,
  Commit,
  CommitDetails,
  FavoriteCommit,
  SortOrder
} from '../types'

/**
 * Pinia store for managing GitHub repositories, commits, and favorites
 */
export const useGithubStore = defineStore('github', () => {
  // State
  const repositories = ref<Repository[]>([])
  const commits = ref<Commit[]>([])
  const favoriteCommits = ref<FavoriteCommit[]>([])
  const selectedRepo = ref<string>('')
  const currentUsername = ref<string>('')
  const loading = ref(false)
  const error = ref<string | null>(null)
  const commitDetails = ref<CommitDetails | null>(null)
  const sortOrder = ref<SortOrder>('newest')
  const page = ref(1)
  const perPage = 10

  // Getters
  const sortedCommits = computed(() => {
    const sorted = [...commits.value]
    if (sortOrder.value === 'newest') {
      return sorted.sort(
        (a, b) =>
          new Date(b.commit.author.date).getTime() -
          new Date(a.commit.author.date).getTime()
      )
    } else {
      return sorted.sort(
        (a, b) =>
          new Date(a.commit.author.date).getTime() -
          new Date(b.commit.author.date).getTime()
      )
    }
  })

  const paginatedCommits = computed(() => {
    return sortedCommits.value.slice(0, page.value * perPage)
  })

  const hasMoreCommits = computed(() => {
    return sortedCommits.value.length > page.value * perPage
  })

  const isFavorite = (sha: string) => {
    return favoriteCommits.value.some((fav: FavoriteCommit) => fav.sha === sha)
  }

  // Actions

  /**
   * Fetch repositories for a given username
   * Handles errors for invalid usernames and rate limiting
   */
  const fetchRepositories = async (username: string) => {
    loading.value = true
    error.value = null
    currentUsername.value = username
    repositories.value = []

    try {
      const response = await fetch(
        `https://api.github.com/users/${username}/repos`
      )

      if (response.status === 404) {
        error.value = `User "${username}" not found. Please check the username and try again.`
        return
      }

      if (response.status === 403) {
        error.value =
          'GitHub API rate limit exceeded. Please try again later.'
        return
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: Repository[] = await response.json()
      repositories.value = data.filter((repo) => !repo.private) // Only public repos
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'An error occurred while fetching repositories.'
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch commits for a specific repository
   * Includes pagination support (10 commits per page)
   */
  const fetchCommits = async (username: string, repoName: string) => {
    loading.value = true
    error.value = null
    selectedRepo.value = repoName
    commits.value = []
    page.value = 1

    try {
      const response = await fetch(
        `https://api.github.com/repos/${username}/${repoName}/commits?per_page=100`
      )

      if (response.status === 404) {
        error.value = 'Repository not found.'
        return
      }

      if (response.status === 403) {
        error.value =
          'GitHub API rate limit exceeded. Please try again later.'
        return
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: Commit[] = await response.json()
      commits.value = data
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'An error occurred while fetching commits.'
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch detailed information for a specific commit
   * Includes file changes, additions, deletions, and stats
   */
  const fetchCommitDetails = async (
    username: string,
    repoName: string,
    sha: string
  ) => {
    loading.value = true
    error.value = null

    try {
      const response = await fetch(
        `https://api.github.com/repos/${username}/${repoName}/commits/${sha}`
      )

      if (response.status === 404) {
        error.value = 'Commit not found.'
        return
      }

      if (response.status === 403) {
        error.value =
          'GitHub API rate limit exceeded. Please try again later.'
        return
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: CommitDetails = await response.json()
      commitDetails.value = data
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'An error occurred while fetching commit details.'
    } finally {
      loading.value = false
    }
  }

  /**
   * Add a commit to favorites
   * Creates a FavoriteCommit object from the current commit data
   */
  const addFavorite = (commit: Commit) => {
    if (isFavorite(commit.sha)) {
      return // Already favorited
    }

    const favorite: FavoriteCommit = {
      sha: commit.sha,
      message: commit.commit.message,
      author: commit.author?.login || commit.commit.author.name,
      date: commit.commit.author.date,
      repoName: selectedRepo.value,
      username: currentUsername.value,
      html_url: commit.html_url
    }

    favoriteCommits.value.push(favorite)
  }

  /**
   * Remove a commit from favorites by SHA
   */
  const removeFavorite = (sha: string) => {
    const index = favoriteCommits.value.findIndex(
      (fav: FavoriteCommit) => fav.sha === sha
    )
    if (index > -1) {
      favoriteCommits.value.splice(index, 1)
    }
  }

  /**
   * Toggle favorite status for a commit
   */
  const toggleFavorite = (commit: Commit) => {
    if (isFavorite(commit.sha)) {
      removeFavorite(commit.sha)
    } else {
      addFavorite(commit)
    }
  }

  /**
   * Set the sort order for commits
   */
  const setSortOrder = (order: SortOrder) => {
    sortOrder.value = order
  }

  /**
   * Load more commits (pagination)
   */
  const loadMoreCommits = () => {
    if (hasMoreCommits.value) {
      page.value += 1
    }
  }

  /**
   * Clear commit details
   */
  const clearCommitDetails = () => {
    commitDetails.value = null
  }

  /**
   * Reset store state
   */
  const reset = () => {
    repositories.value = []
    commits.value = []
    selectedRepo.value = ''
    currentUsername.value = ''
    error.value = null
    commitDetails.value = null
    page.value = 1
  }

  return {
    // State
    repositories,
    commits,
    favoriteCommits,
    selectedRepo,
    currentUsername,
    loading,
    error,
    commitDetails,
    sortOrder,
    page,
    perPage,
    // Getters
    sortedCommits,
    paginatedCommits,
    hasMoreCommits,
    isFavorite,
    // Actions
    fetchRepositories,
    fetchCommits,
    fetchCommitDetails,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    setSortOrder,
    loadMoreCommits,
    clearCommitDetails,
    reset
  }
})

