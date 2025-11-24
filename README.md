# GitHub Commit Explorer

A Vue 3 application for exploring GitHub repositories and commits. Built with TypeScript, Pinia, Vue Router, Vite, and Vitest.

## Features

- 🔍 **Search Repositories**: Enter a GitHub username to fetch and display their public repositories
- 📝 **View Commits**: Browse commits for any repository with commit messages, authors, and dates
- ⭐ **Favorites**: Mark commits as favorites and manage them in a dedicated section
- 📊 **Commit Details**: View detailed information about commits including:
  - Files changed
  - Additions and deletions
  - File-by-file statistics
- 🔄 **Sorting**: Sort commits by date (newest or oldest)
- 📄 **Pagination**: Load commits incrementally (10 at a time)
- ⚠️ **Error Handling**: Graceful handling of invalid usernames, empty data, and API rate limits

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Pinia** - State management
- **Vue Router** - Client-side routing
- **Vite** - Fast build tool and dev server
- **Vitest** - Unit testing framework

## Project Setup

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Run Tests

```bash
npm test
```

Or with UI:
```bash
npm run test:ui
```

## Project Structure

```
src/
├── views/
│   ├── HomeView.vue      # Home page with username input
│   └── RepoView.vue       # Repository and commits display
├── stores/
│   ├── github.ts         # Pinia store for GitHub data
│   └── __tests__/
│       └── github.test.ts # Store unit tests
├── types/
│   └── index.ts          # TypeScript interfaces
├── router/
│   └── index.ts          # Vue Router configuration
├── App.vue               # Root component
└── main.ts               # Application entry point
```



## API Endpoints Used

The application uses the GitHub REST API (no authentication required):

- **Repositories**: `GET https://api.github.com/users/:username/repos`
- **Commits**: `GET https://api.github.com/repos/:username/:repo/commits`
- **Commit Details**: `GET https://api.github.com/repos/:username/:repo/commits/:sha`

## Usage

1. **Home Page**: Enter a GitHub username (e.g., `octocat`) and click "Fetch Repositories"
2. **Repository Selection**: Click on any repository to view its commits
3. **Commits**: 
   - Click the star icon (☆) to mark a commit as favorite
   - Click "View Details" to see file changes and statistics
   - Use the dropdown to sort commits by date
   - Click "Load More Commits" to see additional commits
4. **Favorites**: View and manage your favorite commits in the favorites section

## Key Implementation Details

### State Management (Pinia)

The `github` store manages:
- Repositories list
- Commits for the selected repository
- Favorite commits
- Loading and error states
- Sorting and pagination

### Type Safety

All data structures are typed with TypeScript interfaces:
- `Repository` - GitHub repository data
- `Commit` - Commit information
- `CommitDetails` - Detailed commit data with file changes
- `FavoriteCommit` - Favorite commit structure

### Error Handling

The application handles:
- Invalid usernames (404 errors)
- API rate limiting (403 errors)
- Empty repository/commit lists
- Network errors

### Testing

Unit tests are written for the Pinia store using Vitest, covering:
- Repository fetching
- Commit fetching
- Favorite management
- Sorting logic
- Pagination
- Error handling

## Notes

- The GitHub API has rate limits (60 requests/hour for unauthenticated requests)
- Only public repositories are displayed
- Commit details include file changes, additions, deletions, and statistics
- Favorites are stored in Pinia state (not persisted to localStorage in this implementation)


