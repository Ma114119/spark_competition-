# Port Configuration

## Backend Port: 5001

The backend server runs on port **5001**.

### Configuration Files

1. **backend/.env** - Should contain:
   ```
   PORT=5001
   ```

2. **backend/server.js** - Default port is 5001

3. **frontend/src/config/api.js** - API base URL:
   ```javascript
   const API_BASE_URL = 'http://localhost:5001';
   ```

### Verify Configuration

1. Check `.env` file:
   ```bash
   cd backend
   cat .env | findstr PORT
   ```

2. Start backend:
   ```bash
   npm run dev
   ```

   Should show: `🚀 Server running on port 5001`

3. Test health check:
   ```
   http://localhost:5001/health
   ```

### If Port 5001 is in Use

Run:
```bash
cd backend
npm run kill-port
```

This will kill any process using port 5001.

