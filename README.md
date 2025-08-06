# Housing Manager

A staff accommodation management system built with React and Supabase.

## Features

- **Authentication**: Secure login/signup with Supabase Auth
- **Role-based Access**: Administrator and Employee roles with different permissions
- **Room Management**: Track room assignments and occupancy
- **Maintenance Requests**: Submit and manage maintenance requests
- **Employee Management**: Manage staff and assignments
- **Multi-language Support**: English and Arabic support
- **Dark Mode**: Toggle between light and dark themes

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase**:
   - Follow instructions in `setup-supabase.md`
   - Create the profiles table using the provided SQL
   - Configure authentication URLs

3. **Run the app**:
   ```bash
   npm run dev
   ```

## User Roles

### Administrator
- Full system access
- Manage rooms, employees, and assignments
- Process maintenance requests
- View analytics and reports

### Employee
- View announcements
- Submit maintenance requests
- Track request status
- Limited system access

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **UI Components**: Radix UI, Lucide React
- **Routing**: React Router
- **State Management**: React Context