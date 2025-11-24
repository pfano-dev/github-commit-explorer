import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGithubStore } from '../github'
import type { Commit, Repository } from '../../types'

// Mock fetch globally
global.fetch = vi.fn()

describe('Github Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('fetchRepositories', () => {
    it('should fetch and store repositories successfully', async () => {
      const store = useGithubStore()
      const mockRepos: Repository[] = [
        {
          id: 1,
          name: 'repo1',
          full_name: 'user/repo1',
          description: 'Test repo 1',
          private: false,
          html_url: 'https://github.com/user/repo1',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z'
        },
        {
          id: 2,
          name: 'repo2',
          full_name: 'user/repo2',
          description: 'Test repo 2',
          private: false,
          html_url: 'https://github.com/user/repo2',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z'
        }
      ]

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockRepos
      })

      await store.fetchRepositories('testuser')

      expect(store.repositories).toHaveLength(2)
      expect(store.repositories[0].name).toBe('repo1')
      expect(store.currentUsername).toBe('testuser')
      expect(store.error).toBeNull()
    })

    it('should handle 404 error for invalid username', async () => {
      const store = useGithubStore()

      ;(fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Not Found' })
      })

      await store.fetchRepositories('invaliduser')

      expect(store.repositories).toHaveLength(0)
      expect(store.error).toContain('not found')
    })

    it('should handle 403 rate limit error', async () => {
      const store = useGithubStore()

      ;(fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({ message: 'API rate limit exceeded' })
      })

      await store.fetchRepositories('testuser')

      expect(store.error).toContain('rate limit')
    })

    it('should filter out private repositories', async () => {
      const store = useGithubStore()
      const mockRepos: Repository[] = [
        {
          id: 1,
          name: 'public-repo',
          full_name: 'user/public-repo',
          description: 'Public repo',
          private: false,
          html_url: 'https://github.com/user/public-repo',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z'
        },
        {
          id: 2,
          name: 'private-repo',
          full_name: 'user/private-repo',
          description: 'Private repo',
          private: true,
          html_url: 'https://github.com/user/private-repo',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z'
        }
      ]

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockRepos
      })

      await store.fetchRepositories('testuser')

      expect(store.repositories).toHaveLength(1)
      expect(store.repositories[0].name).toBe('public-repo')
    })
  })

  describe('fetchCommits', () => {
    it('should fetch and store commits successfully', async () => {
      const store = useGithubStore()
      const mockCommits: Commit[] = [
        {
          sha: 'abc123',
          commit: {
            message: 'Test commit',
            author: {
              name: 'Test User',
              email: 'test@example.com',
              date: '2023-01-01T00:00:00Z'
            }
          },
          author: {
            login: 'testuser',
            avatar_url: 'https://example.com/avatar.png'
          },
          html_url: 'https://github.com/user/repo/commit/abc123'
        }
      ]

      ;(fetch as any).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockCommits
      })

      await store.fetchCommits('testuser', 'testrepo')

      expect(store.commits).toHaveLength(1)
      expect(store.commits[0].sha).toBe('abc123')
      expect(store.selectedRepo).toBe('testrepo')
      expect(store.page).toBe(1)
    })

    it('should handle errors when fetching commits', async () => {
      const store = useGithubStore()

      ;(fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Not Found' })
      })

      await store.fetchCommits('testuser', 'invalidrepo')

      expect(store.commits).toHaveLength(0)
      expect(store.error).toContain('not found')
    })
  })

  describe('favorites management', () => {
    it('should add a commit to favorites', () => {
      const store = useGithubStore()
      store.currentUsername = 'testuser'
      store.selectedRepo = 'testrepo'

      const commit: Commit = {
        sha: 'abc123',
        commit: {
          message: 'Test commit',
          author: {
            name: 'Test User',
            email: 'test@example.com',
            date: '2023-01-01T00:00:00Z'
          }
        },
        author: {
          login: 'testuser',
          avatar_url: 'https://example.com/avatar.png'
        },
        html_url: 'https://github.com/user/repo/commit/abc123'
      }

      store.addFavorite(commit)

      expect(store.favoriteCommits).toHaveLength(1)
      expect(store.favoriteCommits[0].sha).toBe('abc123')
      expect(store.isFavorite('abc123')).toBe(true)
    })

    it('should not add duplicate favorites', () => {
      const store = useGithubStore()
      store.currentUsername = 'testuser'
      store.selectedRepo = 'testrepo'

      const commit: Commit = {
        sha: 'abc123',
        commit: {
          message: 'Test commit',
          author: {
            name: 'Test User',
            email: 'test@example.com',
            date: '2023-01-01T00:00:00Z'
          }
        },
        author: {
          login: 'testuser',
          avatar_url: 'https://example.com/avatar.png'
        },
        html_url: 'https://github.com/user/repo/commit/abc123'
      }

      store.addFavorite(commit)
      store.addFavorite(commit) // Try to add again

      expect(store.favoriteCommits).toHaveLength(1)
    })

    it('should remove a commit from favorites', () => {
      const store = useGithubStore()
      store.currentUsername = 'testuser'
      store.selectedRepo = 'testrepo'

      const commit: Commit = {
        sha: 'abc123',
        commit: {
          message: 'Test commit',
          author: {
            name: 'Test User',
            email: 'test@example.com',
            date: '2023-01-01T00:00:00Z'
          }
        },
        author: {
          login: 'testuser',
          avatar_url: 'https://example.com/avatar.png'
        },
        html_url: 'https://github.com/user/repo/commit/abc123'
      }

      store.addFavorite(commit)
      expect(store.favoriteCommits).toHaveLength(1)

      store.removeFavorite('abc123')
      expect(store.favoriteCommits).toHaveLength(0)
      expect(store.isFavorite('abc123')).toBe(false)
    })

    it('should toggle favorite status', () => {
      const store = useGithubStore()
      store.currentUsername = 'testuser'
      store.selectedRepo = 'testrepo'

      const commit: Commit = {
        sha: 'abc123',
        commit: {
          message: 'Test commit',
          author: {
            name: 'Test User',
            email: 'test@example.com',
            date: '2023-01-01T00:00:00Z'
          }
        },
        author: {
          login: 'testuser',
          avatar_url: 'https://example.com/avatar.png'
        },
        html_url: 'https://github.com/user/repo/commit/abc123'
      }

      store.toggleFavorite(commit)
      expect(store.isFavorite('abc123')).toBe(true)

      store.toggleFavorite(commit)
      expect(store.isFavorite('abc123')).toBe(false)
    })
  })

  describe('sorting', () => {
    it('should sort commits by newest first', () => {
      const store = useGithubStore()
      store.commits = [
        {
          sha: 'old',
          commit: {
            message: 'Old commit',
            author: {
              name: 'User',
              email: 'user@example.com',
              date: '2023-01-01T00:00:00Z'
            }
          },
          author: null,
          html_url: 'https://github.com/user/repo/commit/old'
        },
        {
          sha: 'new',
          commit: {
            message: 'New commit',
            author: {
              name: 'User',
              email: 'user@example.com',
              date: '2023-01-02T00:00:00Z'
            }
          },
          author: null,
          html_url: 'https://github.com/user/repo/commit/new'
        }
      ]
      store.setSortOrder('newest')

      expect(store.sortedCommits[0].sha).toBe('new')
      expect(store.sortedCommits[1].sha).toBe('old')
    })

    it('should sort commits by oldest first', () => {
      const store = useGithubStore()
      store.commits = [
        {
          sha: 'new',
          commit: {
            message: 'New commit',
            author: {
              name: 'User',
              email: 'user@example.com',
              date: '2023-01-02T00:00:00Z'
            }
          },
          author: null,
          html_url: 'https://github.com/user/repo/commit/new'
        },
        {
          sha: 'old',
          commit: {
            message: 'Old commit',
            author: {
              name: 'User',
              email: 'user@example.com',
              date: '2023-01-01T00:00:00Z'
            }
          },
          author: null,
          html_url: 'https://github.com/user/repo/commit/old'
        }
      ]
      store.setSortOrder('oldest')

      expect(store.sortedCommits[0].sha).toBe('old')
      expect(store.sortedCommits[1].sha).toBe('new')
    })
  })

  describe('pagination', () => {
    it('should paginate commits correctly', () => {
      const store = useGithubStore()
      // Create 15 commits
      store.commits = Array.from({ length: 15 }, (_, i) => ({
        sha: `commit-${i}`,
        commit: {
          message: `Commit ${i}`,
          author: {
            name: 'User',
            email: 'user@example.com',
            date: `2023-01-${String(i + 1).padStart(2, '0')}T00:00:00Z`
          }
        },
        author: null,
        html_url: `https://github.com/user/repo/commit/commit-${i}`
      }))

      store.setSortOrder('newest')
      store.page = 1

      // First page should show 10 commits
      expect(store.paginatedCommits).toHaveLength(10)
      expect(store.hasMoreCommits).toBe(true)

      // Load more
      store.loadMoreCommits()
      expect(store.page).toBe(2)
      expect(store.paginatedCommits).toHaveLength(15)
      expect(store.hasMoreCommits).toBe(false)
    })
  })

  describe('reset', () => {
    it('should reset all state', () => {
      const store = useGithubStore()
      store.repositories = [
        {
          id: 1,
          name: 'repo',
          full_name: 'user/repo',
          description: 'Test',
          private: false,
          html_url: 'https://github.com/user/repo',
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z'
        }
      ]
      store.commits = []
      store.selectedRepo = 'testrepo'
      store.currentUsername = 'testuser'
      store.error = 'Some error'
      store.page = 2

      store.reset()

      expect(store.repositories).toHaveLength(0)
      expect(store.commits).toHaveLength(0)
      expect(store.selectedRepo).toBe('')
      expect(store.currentUsername).toBe('')
      expect(store.error).toBeNull()
      expect(store.page).toBe(1)
    })
  })
})


