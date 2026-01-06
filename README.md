# UiPath Orchestrator Process Manager

A professional enterprise dashboard for viewing and managing UiPath Orchestrator processes with a clean, information-dense table interface. Built with React, TypeScript, and the official UiPath SDK for seamless integration with your UiPath automation environment.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/swati354/uipath-orchestrator-process-manager)

## Features

- **Process Management**: View all processes from your UiPath Orchestrator with sortable columns for name, description, version, folder, and status
- **Folder Filtering**: Filter processes by Orchestrator folder for organized viewing
- **Search Functionality**: Quickly find specific processes by name or description
- **Status Filters**: View processes by their current state (available, running, failed)
- **Process Actions**: Start processes directly from the dashboard with parameter support
- **Real-time Updates**: Automatic refresh every 30 seconds to maintain data accuracy
- **Professional UI**: Clean, enterprise-appropriate design with proper status color coding
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: shadcn/ui + Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **UiPath Integration**: Official UiPath TypeScript SDK
- **State Management**: React Query for server state, Zustand for client state
- **Authentication**: OAuth 2.0 with UiPath External Apps
- **Deployment**: Cloudflare Pages
- **Package Manager**: Bun

## Prerequisites

- **Bun** (latest version) - [Install Bun](https://bun.sh/docs/installation)
- **UiPath Orchestrator** instance with API access
- **UiPath External App** configured for OAuth authentication

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd uipath-process-manager
bun install
```

### 2. Configure UiPath OAuth

Create a `.env` file in the project root with your UiPath configuration:

```env
VITE_UIPATH_BASE_URL=https://your-orchestrator-url.com
VITE_UIPATH_ORG_NAME=your-organization-name
VITE_UIPATH_TENANT_NAME=your-tenant-name
VITE_UIPATH_CLIENT_ID=your-oauth-client-id
VITE_UIPATH_REDIRECT_URI=http://localhost:3000
VITE_UIPATH_SCOPE=OR.Execution OR.Folders OR.Assets
```

### 3. UiPath External App Configuration

1. Log into your UiPath Orchestrator
2. Navigate to **Admin** → **External Applications**
3. Create a new External App with:
   - **App Type**: Confidential Client
   - **Redirect URIs**: `http://localhost:3000` (development) and your production URL
   - **Scopes**: `OR.Execution`, `OR.Folders`, `OR.Assets` (minimum required)
4. Copy the **Client ID** to your `.env` file

### 4. Start Development Server

```bash
bun run dev
```

The application will be available at `http://localhost:3000`.

## Usage

### Authentication Flow

1. On first visit, you'll be redirected to UiPath for OAuth authentication
2. Grant the requested permissions to your UiPath organization
3. You'll be redirected back to the application with access to your processes

### Managing Processes

- **View Processes**: All processes are displayed in a sortable table format
- **Filter by Folder**: Use the folder dropdown to filter processes by Orchestrator folder
- **Search**: Type in the search box to find processes by name or description
- **Start Process**: Click the "Start" button on any available process
- **Process Details**: Click on a process row to view detailed information

### Status Indicators

- 🟢 **Green**: Available processes ready to start
- 🟡 **Yellow**: Running processes currently executing
- 🔴 **Red**: Failed processes that encountered errors

## Development

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   └── uipath/         # UiPath-specific components
├── hooks/              # React Query hooks for UiPath API
├── lib/                # Utility functions and SDK configuration
├── pages/              # Application pages
└── main.tsx           # Application entry point
```

### Available Scripts

```bash
# Start development server
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview

# Run linting
bun run lint
```

### UiPath SDK Integration

The application uses pre-built React Query hooks for UiPath API interactions:

```typescript
import { useUiPathProcesses, useStartProcess } from '@/hooks/useUiPathProcesses';

function ProcessList() {
  const { data: processes, isLoading } = useUiPathProcesses();
  const startProcess = useStartProcess();

  const handleStart = (processKey: string) => {
    startProcess.mutate({ processKey, folderId: 123 });
  };

  // Component implementation...
}
```

### Adding New Features

1. **New UiPath Services**: Create hooks in `src/hooks/useUiPath[Service].ts`
2. **UI Components**: Add components to `src/components/uipath/`
3. **Pages**: Create new pages in `src/pages/`

## Deployment

### Cloudflare Pages

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/swati354/uipath-orchestrator-process-manager)

#### Manual Deployment

1. **Build the application**:
   ```bash
   bun run build
   ```

2. **Deploy to Cloudflare Pages**:
   - Connect your repository to Cloudflare Pages
   - Set build command: `bun run build`
   - Set build output directory: `dist`
   - Add environment variables from your `.env` file

3. **Configure Environment Variables**:
   In Cloudflare Pages dashboard, add:
   - `VITE_UIPATH_BASE_URL`
   - `VITE_UIPATH_ORG_NAME`
   - `VITE_UIPATH_TENANT_NAME`
   - `VITE_UIPATH_CLIENT_ID`
   - `VITE_UIPATH_REDIRECT_URI` (your production URL)
   - `VITE_UIPATH_SCOPE`

4. **Update UiPath External App**:
   Add your production URL to the redirect URIs in your UiPath External App configuration.

### Other Platforms

The application builds to static files and can be deployed to any static hosting service:

- **Vercel**: Connect repository and deploy
- **Netlify**: Drag and drop the `dist` folder
- **AWS S3**: Upload `dist` contents to S3 bucket

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_UIPATH_BASE_URL` | Your UiPath Orchestrator URL | Yes |
| `VITE_UIPATH_ORG_NAME` | Organization name | Yes |
| `VITE_UIPATH_TENANT_NAME` | Tenant name | Yes |
| `VITE_UIPATH_CLIENT_ID` | OAuth Client ID from External App | Yes |
| `VITE_UIPATH_REDIRECT_URI` | OAuth redirect URI | No (defaults to current origin) |
| `VITE_UIPATH_SCOPE` | OAuth scopes | No (defaults to `OR.Execution`) |

## Troubleshooting

### Authentication Issues

- **"Client ID not found"**: Verify your External App configuration in UiPath Orchestrator
- **"Redirect URI mismatch"**: Ensure the redirect URI in your External App matches your application URL
- **"Insufficient permissions"**: Check that your External App has the required scopes

### API Issues

- **"Process not found"**: Verify the process exists in the specified folder
- **"Folder access denied"**: Ensure your user has access to the folder containing the processes
- **"Rate limiting"**: The application automatically handles rate limiting with appropriate delays

### Development Issues

- **Build errors**: Ensure you're using Bun as the package manager
- **TypeScript errors**: Check that all UiPath SDK types are properly imported
- **Environment variables**: Verify all required variables are set in your `.env` file

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and test thoroughly
4. Commit with descriptive messages: `git commit -m "Add process filtering feature"`
5. Push to your branch: `git push origin feature/new-feature`
6. Create a Pull Request

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section above
2. Review UiPath SDK documentation
3. Create an issue in this repository with detailed information about your problem

---

Built with ❤️ using UiPath SDK and modern web technologies.