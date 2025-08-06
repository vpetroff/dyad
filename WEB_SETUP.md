# Running Dyad as a Web Application

This document explains how to run your Electron-based Dyad project as a web application.

## Quick Start

1. **Start the web development server:**
   ```bash
   npm run web:dev
   ```

2. **Open your browser to:**
   ```
   http://localhost:3000
   ```

## Available Commands

- `npm run web:dev` - Start development server
- `npm run web:build` - Build for production
- `npm run web:preview` - Preview production build

## Architecture Changes

### What Was Done

1. **Created Web API Client** (`src/api/web_client.ts`)
   - Replaces Electron IPC calls with HTTP requests
   - Uses Server-Sent Events for real-time communication
   - Maintains the same interface as the Electron IPC client

2. **Added Client Factory** (`src/api/client.ts`)
   - Automatically switches between Electron IPC and Web API
   - Detects the runtime environment

3. **Web-Specific Entry Point** (`src/web.tsx`)
   - Modified version of `renderer.tsx` for web environment
   - Removes Electron-specific code

4. **Separate Vite Config** (`vite.web.config.mts`)
   - Configured for web builds
   - Defines environment variables to distinguish web builds

### What You Need to Implement

#### 1. Backend API Server

You'll need to create a backend server that provides the same functionality as your Electron main process. This should include:

**Required Endpoints:**
```
GET  /api/apps                    - List apps
POST /api/apps                    - Create app
GET  /api/apps/:id                - Get app details
PUT  /api/apps/:id/rename         - Rename app
DELETE /api/apps/:id              - Delete app

GET  /api/chats/:id               - Get chat
POST /api/chats                   - Create chat
GET  /api/apps/:id/chats          - List chats for app

GET  /api/settings                - Get user settings
PUT  /api/settings                - Update settings

GET  /api/language-models         - Get available models
GET  /api/language-model-providers - Get providers

GET  /api/apps/:id/files/:path    - Read file
PUT  /api/apps/:id/files/:path    - Write file

GET  /api/apps/:id/env-vars       - Get environment variables
PUT  /api/apps/:id/env-vars       - Set environment variables

GET  /api/chats/:id/stream        - Server-sent events for chat streaming
```

#### 2. File System Abstraction

Since web apps can't access the local file system directly, you'll need to:

- Store app files on the server
- Implement a virtual file system
- Handle file uploads/downloads through the API

#### 3. Authentication & Sessions

Implement user authentication and session management since there's no local user context like in Electron.

#### 4. Database Migration

Move your SQLite database to a server-side database (PostgreSQL, MySQL, etc.) that can be accessed via your API.

## Current Limitations

The current web implementation has these limitations:

1. **No File System Access** - Can't read/write local files
2. **No Desktop Integration** - No file dialogs, notifications, etc.
3. **No Local Processes** - Can't run local development servers
4. **Limited Settings** - Some settings may not apply to web environment

## Environment Detection

The code automatically detects whether it's running in:
- Electron environment (uses IPC)
- Web environment (uses HTTP API)

This is handled by the client factory in `src/api/client.ts`.

## Next Steps

1. **Implement the backend API** based on the endpoints listed above
2. **Set up a database** to replace the local SQLite database
3. **Configure authentication** for multi-user support
4. **Test the web version** and fix any remaining Electron dependencies
5. **Deploy** both the web app and API server

## Development Tips

- Use browser dev tools to debug API calls
- Monitor the console for environment detection messages
- Check network tab for failed API requests
- The web client includes mock implementations for some Electron-specific features
