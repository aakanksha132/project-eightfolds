# Attendance Management System

An Angular-based attendance management application with check-in/check-out functionality, attendance reports, and user authentication.

## How to Run the Project

### Prerequisites
- Node.js (v18 or higher)
- npm (v11.6.2 or higher)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
     nvm use
     then
     ng s
   ```

3. **Access the application:**
   - Open your browser and navigate to `http://localhost:4200/`

### Build for Production

```bash
npm run build
```

## Folder Structure

```
src/
├── app/
│   ├── attendance/              # Attendance module
│   │   ├── attendance.component.*
│   │   ├── attendance.service.ts    # State management for attendance records
│   │   ├── checkin-form-dialog.component.*
│   │   └── checkout-dialog.component.*
│   ├── core/                    # Core/shared functionality
│   │   └── auth.interceptor.ts     # HTTP interceptor for authentication
│   ├── login/                   # Login module
│   │   ├── login.component.*
│   │   └── login.service.ts        # Authentication service
│   ├── report/                  # Reports module
│   │   └── report.component.*
│   ├── sidebar/                 # Sidebar navigation component
│   │   └── sidebar.component.*
│   ├── app.config.ts            # Application configuration (interceptors, routing)
│   ├── app.routes.ts            # Route definitions
│   └── app.ts                   # Root component
├── environments/
│   └── environment.ts           # Environment configuration
└── main.ts                      # Application entry point
```

## Architecture Overview

### HTTP Interceptor

**Location:** `src/app/core/auth.interceptor.ts`

The `authInterceptor` is a functional HTTP interceptor that automatically attaches authentication tokens to outgoing HTTP requests.

**How it works:**
- Reads the `auth_token` from `localStorage`
- Clones the request and adds `Authorization: Bearer <token>` header
- Only attaches token if it exists (doesn't break requests without token)
- Registered in `app.config.ts` using `withInterceptors([authInterceptor])`

**Usage:**
All HTTP requests made through Angular's `HttpClient` automatically include the auth token (if present) without requiring manual header configuration in each service.

### Routing

**Location:** `src/app/app.routes.ts`

The application uses Angular's standalone routing configuration.

**Routes:**
- `/` → Redirects to `/login`
- `/login` → LoginComponent (authentication)
- `/attendance` → AttendanceComponent (main dashboard)
- `/dashboard` → AttendanceComponent (alias)
- `/report` → ReportComponent (attendance reports)

**Configuration:**
Routes are registered in `app.config.ts` using `provideRouter(routes)`.

### State Management

The application uses a combination of RxJS Observables and localStorage for state management:

#### 1. **Attendance State** (`AttendanceService`)
**Location:** `src/app/attendance/attendance.service.ts`

- Uses `BehaviorSubject` to manage attendance records
- Exposes `attendanceRecords$` Observable for reactive updates
- Persists data to `localStorage` (key: `attendanceRecords`)
- Provides methods:
  - `getRecords()` - Get current records
  - `addRecord()` - Add new attendance record
  - `updateRecord()` - Update existing record
  - `deleteTodayRecord()` - Delete today's record
  - `loadRecords()` - Load from localStorage

**State Flow:**
```
Component → Service Method → BehaviorSubject.next() → localStorage → Observable emits → Components update
```

#### 2. **Authentication State** (`LoginService`)
**Location:** `src/app/login/login.service.ts`

- Stores auth token in `localStorage` (key: `auth_token`)
- Provides methods:
  - `login()` - Authenticate and store token
  - `logout()` - Remove token
  - `isLoggedIn()` - Check authentication status
  - `getToken()` - Retrieve current token

#### 3. **Sidebar State** (`SidebarComponent`)
**Location:** `src/app/sidebar/sidebar.component.ts`

- Uses static properties for shared state across instances
- Exposes `stateChange$` Subject for state change notifications
- Manages sidebar open/closed state

**State Pattern:**
- **Reactive:** Components subscribe to Observables for automatic updates
- **Persistent:** Critical data (attendance records, auth token) stored in localStorage
- **Centralized:** Services act as single source of truth
