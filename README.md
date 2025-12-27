# CipherSQLStudio

A browser-based SQL learning platform where students can practice SQL queries against pre-configured assignments with real-time execution and intelligent hints.

## Features

- **Assignment Listing**: Browse all available SQL assignments with difficulty levels
- **SQL Editor**: Write and execute SQL queries using Monaco Editor
- **Real-time Execution**: Execute queries against PostgreSQL and see results instantly
- **Sample Data Viewer**: View table schemas and sample data for each assignment
- **Intelligent Hints**: Get helpful hints from LLM (Google Gemini) without revealing complete solutions
- **Responsive Design**: Mobile-first design that works on all devices

## Technology Stack

### Frontend
- **React.js**: UI framework
- **React Router**: Navigation
- **Monaco Editor**: SQL code editor
- **SCSS**: Styling with mobile-first responsive design
- **Axios**: HTTP client

### Backend
- **Node.js / Express.js**: Server runtime and framework
- **MongoDB**: Persistence database (for assignments)
- **PostgreSQL**: Sandbox database (for query execution)
- **Google Gemini API**: LLM integration for hints

## Project Structure

```
ciphersqlstudio/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   └── styles/         # SCSS files
│   └── package.json
├── server/                 # Express backend
│   ├── config/             # Database configuration
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- MongoDB (or MongoDB Atlas account)
- Google Gemini API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ciphersqlstudio
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```
   This will install dependencies for root, server, and client.

3. **Set up environment variables**

   **Server (.env)**
   ```bash
   cd server
   cp env.example.txt .env
   # Or create .env manually and copy contents from env.example.txt
   ```
   Edit `server/.env` with your configuration:
   - `MONGODB_URI`: Your MongoDB connection string
   - `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE`: PostgreSQL credentials
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `CLIENT_URL`: Frontend URL (default: http://localhost:3000)

   **Client (.env)**
   ```bash
   cd client
   cp .env.example .env
   ```
   Edit `client/.env`:
   - `REACT_APP_API_URL`: Backend API URL (default: http://localhost:5000/api)

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb sql_sandbox
   
   # Or using psql
   psql -U postgres
   CREATE DATABASE sql_sandbox;
   ```

5. **Set up MongoDB**
   - If using MongoDB Atlas, use the connection string in `.env`
   - If using local MongoDB, ensure it's running on default port 27017

6. **Seed sample data (optional)**
   You can manually insert assignments into MongoDB using MongoDB Compass or the MongoDB shell.

   Example assignment document:
   ```json
   {
     "title": "Find All Customers",
     "description": "Write a query to retrieve all customer information",
     "difficulty": "Easy",
     "question": "Write a SQL query to select all columns from the customers table.",
     "requirements": ["Use SELECT statement", "Select all columns"],
     "tableSchemas": [
       {
         "tableName": "customers",
         "schema": "id INT, name VARCHAR(100), email VARCHAR(100), created_at DATE",
         "sampleData": [
           {"id": 1, "name": "John Doe", "email": "john@example.com", "created_at": "2024-01-01"},
           {"id": 2, "name": "Jane Smith", "email": "jane@example.com", "created_at": "2024-01-02"}
         ]
       }
     ],
     "expectedColumns": ["id", "name", "email", "created_at"]
   }
   ```

## Running the Application

### Development Mode

From the root directory:
```bash
npm run dev
```

This will start both the server (port 5000) and client (port 3000) concurrently.

Or run them separately:

**Terminal 1 - Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Client:**
```bash
cd client
npm start
```

### Production Build

**Build client:**
```bash
cd client
npm run build
```

**Start server:**
```bash
cd server
npm start
```

## API Endpoints

### Assignments
- `GET /api/assignments` - Get all assignments
- `GET /api/assignments/:id` - Get assignment by ID

### Query Execution
- `POST /api/execute` - Execute SQL query
  ```json
  {
    "query": "SELECT * FROM customers",
    "assignmentId": "optional-assignment-id"
  }
  ```

### Hints
- `POST /api/hints` - Get hint for assignment
  ```json
  {
    "assignmentId": "assignment-id",
    "userQuery": "optional-current-query"
  }
  ```

## Security Features

- SQL query validation (only SELECT queries allowed)
- Blocked dangerous keywords (DROP, DELETE, ALTER, etc.)
- Query timeout (10 seconds)
- Input sanitization
- CORS configuration

## Responsive Breakpoints

The application uses mobile-first design with the following breakpoints:
- **Mobile**: 320px
- **Tablet**: 641px
- **Desktop**: 1024px
- **Large Desktop**: 1281px

## Technology Choices Explanation

### Frontend
- **React.js**: Chosen for component-based architecture and ecosystem
- **Monaco Editor**: Industry-standard code editor (powers VS Code) with excellent SQL support
- **SCSS**: Allows for maintainable, organized styles with variables, mixins, and nesting
- **React Router**: Simple and effective client-side routing

### Backend
- **Express.js**: Minimal, flexible Node.js framework
- **MongoDB**: NoSQL database for flexible assignment storage
- **PostgreSQL**: Industry-standard SQL database for realistic query practice
- **Google Gemini API**: Fast and efficient LLM service with excellent prompt engineering capabilities

## Data Flow Diagram

```
User clicks "Execute Query"
    ↓
Frontend sends POST /api/execute with query
    ↓
Backend validates query (security checks)
    ↓
Backend connects to PostgreSQL pool
    ↓
Query executed with timeout protection
    ↓
Results formatted (columns, rows, rowCount)
    ↓
Response sent to frontend
    ↓
Frontend updates state with results
    ↓
Results displayed in Results Panel table
```

## Future Enhancements

- User authentication and login system
- Save user's query attempts
- Progress tracking
- Assignment completion status
- Query history
- More advanced hint system

## License

ISC

## Contributing

This is an educational project. Feel free to fork and modify for learning purposes.

