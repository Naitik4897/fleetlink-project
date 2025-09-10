# FleetLink - Fleet Management System

A full-stack web application for fleet management with vehicle booking functionality.

## Features

- User authentication (login/register)
- Vehicle management (add, view vehicles)
- Booking system (search and book vehicles)
- User dashboard (view bookings)

## Tech Stack

**Frontend:**
- React.js
- CSS3

**Backend:**
- Node.js
- Express.js
- MongoDB/Database

## Installation

### Prerequisites
- Node.js installed
- MongoDB running (or database setup)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/fleetlink-project.git
   cd fleetlink-project
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your database credentials
   npm start
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm start
   ```

## Usage

1. Register a new account or login
2. Add vehicles to the fleet
3. Search and book available vehicles
4. View your bookings in the dashboard

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/vehicles` - Get all vehicles
- `POST /api/vehicles` - Add new vehicle
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
