# Quick Setup Guide - CipherSQLStudio

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# From root directory
npm run install-all
```

### 2. Configure Environment Variables

**Backend (server/.env):**
```bash
cd server
# Copy the example file
cp env.example.txt .env
# Edit .env with your actual values
```

Required variables:
- `MONGODB_URI`: Your MongoDB connection string
- `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE`: PostgreSQL credentials
- `GEMINI_API_KEY`: Your Google Gemini API key

**Frontend (client/.env):**
```bash
cd client
# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
```

### 3. Set Up PostgreSQL

```bash
# Create database
createdb sql_sandbox

# Or using psql
psql -U postgres
CREATE DATABASE sql_sandbox;
\q

# Run setup script
psql -U postgres -d sql_sandbox -f server/setup-postgres.sql
```

### 4. Set Up MongoDB

**Option A: MongoDB Atlas (Recommended)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Add to `server/.env` as `MONGODB_URI`

**Option B: Local MongoDB**
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/ciphersqlstudio`

### 5. Seed Sample Data

```bash
cd server
node seed.js
```

This will:
- Create sample assignments in MongoDB
- Show you the SQL to run in PostgreSQL

### 6. Start the Application

**Development Mode (both server and client):**
```bash
# From root directory
npm run dev
```

**Or run separately:**

Terminal 1 - Server:
```bash
cd server
npm run dev
```

Terminal 2 - Client:
```bash
cd client
npm start
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Troubleshooting

### PostgreSQL Connection Error
- Ensure PostgreSQL is running
- Check credentials in `.env`
- Verify database exists: `psql -U postgres -l`

### MongoDB Connection Error
- Check connection string format
- Verify network access (for Atlas)
- Test connection: `mongosh "your-connection-string"`

### Google Gemini API Error
- Verify API key is correct
- Get your API key from: https://makersuite.google.com/app/apikey
- Check API key has quota/credits
- Review error message in server logs

### Port Already in Use
- Change `PORT` in `server/.env`
- Change React port: `PORT=3001 npm start` in client

## Next Steps

1. Create your own assignments in MongoDB
2. Add more tables to PostgreSQL
3. Customize the UI styling
4. Add more features (authentication, progress tracking, etc.)

