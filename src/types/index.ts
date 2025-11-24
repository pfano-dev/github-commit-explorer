/**
 * TypeScript interfaces for GitHub API responses and application data
 */

// Repository interface matching GitHub API response
export interface Repository {
  id: number
  name: string
  full_name: string
  description: string | null
  private: boolean
  html_url: string
  created_at: string
  updated_at: string
}

// Commit interface matching GitHub API response
export interface Commit {
  sha: string
  commit: {
    message: string
    author: {
      name: string
      email: string
      date: string
    }
  }
  author: {
    login: string
    avatar_url: string
  } | null
  html_url: string
}

// Commit details interface for detailed commit information
export interface CommitDetails {
  sha: string
  commit: {
    message: string
    author: {
      name: string
      email: string
      date: string
    }
    stats: {
      total: number
      additions: number
      deletions: number
    }
  }
  files: Array<{
    filename: string
    status: 'added' | 'removed' | 'modified' | 'renamed'
    additions: number
    deletions: number
    changes: number
    patch?: string
  }>
  stats: {
    total: number
    additions: number
    deletions: number
  }
  author: {
    login: string
    avatar_url: string
  } | null
  html_url: string
}

// Favorite commit interface (stored in Pinia)
export interface FavoriteCommit {
  sha: string
  message: string
  author: string
  date: string
  repoName: string
  username: string
  html_url: string
}

// Sort order type
export type SortOrder = 'newest' | 'oldest'


