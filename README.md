# Parking Management System (PMS)

A modern, responsive web application for managing parking bookings, availability, and user feedback. Built with React.js and Appwrite.

## Features

- **User Authentication**: Secure Sign Up and Login.
- **Real-time Availability**: View parking areas and slot status in real-time.
- **Booking System**: Select slots, conflict detection, and booking confirmation.
- **Admin Dashboard**: Manage parking areas, view statistics, and handle feedback.
- **Offline Demo Mode**: Fully functional demo mode using LocalStorage when Appwrite is not connected.
- **User Dashboard**: Manage your active bookings.
- **Responsive Design**: Works seamlessly on desktop and mobile.

## Technology Stack

- **Frontend**: React.js, Vite
- **Routing**: React Router v6
- **Backend (BaaS)**: Appwrite (Auth, Databases, Realtime)
- **Styling**: Modern CSS (Modules & Utility-first approach)
- **Icons**: Lucide React
- **Testing**: Vitest

## Getting Started

### Prerequisites

- Node.js (v18+)
- Appwrite Instance (Optional for Demo Mode)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd pms
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Appwrite (Optional):**
   - Rename or update `src/lib/appwrite.js` with your Project ID and Endpoint.
   - Ensure the following collections exist in Database `pms-main`:
     - `parking_areas`
     - `parking_slots`
     - `bookings`
     - `feedbacks`

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

### Running Tests

Run the unit test suite for critical business logic (e.g., booking validation):
```bash
npm run test
```

## Project Structure

- `src/components`: Reusable UI components (Navbar, etc.)
- `src/pages`: Application pages (Home, Login, Admin, etc.)
- `src/lib`: Service wrappers (Appwrite, DB) and utilities.
- `src/context`: React Context providers (Auth).
- `src/tests`: Unit tests.

## Demo Mode

If the application cannot connect to the Appwrite backend (e.g., incorrect Project ID or network issue), it automatically falls back to **Demo Mode**. 
- Data is persisted in your browser's `localStorage`.
- You can test the full flow: Register -> Book -> Admin.

## License

ISC
"# parking_management_system" 
"# parking_management_system" 
"# parking_management_system" 
