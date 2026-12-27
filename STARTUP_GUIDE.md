# 🚀 FACESHIELD - QUICK START GUIDE

## 📦 COMPLETE SETUP STATUS

```
✅ MongoDB Database Connected
✅ Admin User Seeded
✅ Backend Routes Ready
✅ Authentication System Ready
✅ Role-Based Access Configured
✅ Password Hashing (Bcrypt) Active
✅ JWT Token System Ready
✅ CORS Configured for Frontend
```

---

## 🎯 QUICK COMMANDS

### Terminal 1: Start Backend Server
```powershell
cd backend
npm start
# or with auto-reload:
npm run dev
```

Expected output:
```
╔════════════════════════════════════════╗
║    🛡️  FaceShield Backend Server      ║
╚════════════════════════════════════════╝

📡 Server Status: RUNNING ✅
🔗 URL: http://localhost:5000

═══════════════════════════════════════════════════════════
✅ MONGODB DATABASE CONNECTED SUCCESSFULLY
═══════════════════════════════════════════════════════════
📍 Database Host: ac-yrb3qk3-shard-00-01.ypeixya.mongodb.net
📊 Database Name: faceshield
═══════════════════════════════════════════════════════════
```

### Terminal 2: Start Frontend Server
```powershell
cd frontend
npm run dev
```

Access at: `http://localhost:5176`

---

## 👤 LOGIN CREDENTIALS

### Admin Account
| Field | Value |
|-------|-------|
| Email | `admin@faceshield.com` |
| Username | `admin` |
| Password | `Admin@12345` |

### Test User (Create yourself via signup)
- Go to: `http://localhost:5176/signup`
- Create any username and password
- Password will be hashed automatically in database

---

## 🔌 API ENDPOINTS

### Authentication
```
POST   /api/auth/signup         → Register new user
POST   /api/auth/login          → Login with username/password
GET    /api/auth/me             → Get current user (requires token)
```

### Health Check
```
GET    /api/health              → Check if server is running
```

---

## 🛡️ HOW SECURITY WORKS

### Password Storage
1. User enters password in signup form
2. Password sent to backend
3. Bcryptjs hashes password with 10 salt rounds
4. Only hash stored in MongoDB (never plain text)
5. Matches verified using bcrypt.compare() on login

### Session Security
1. Upon successful login, JWT token created
2. Token contains: user ID, role, isAdmin status
3. Token sent to frontend
4. Frontend stores in localStorage
5. Included in Authorization header for protected routes
6. Backend verifies token signature before granting access

### Database Security
- IP Whitelist: ✅ Configured (0.0.0.0/0 for development)
- Credentials: ✅ In .env file (NOT in code)
- Collections: ✅ Auto-created with proper indexes

---

## 📊 DATABASE STRUCTURE

### USERS Collection
```javascript
{
  _id: ObjectId,
  username: "admin",
  email: "admin@faceshield.com",
  password: "$2a$10$hashed_password_hash...",  // bcrypt hash
  role: "admin",
  isAdmin: true,
  isFaceRegistered: false,
  failedLoginAttempts: 0,
  lastLoginTime: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### EVENTS Collection (Created on first event)
```javascript
{
  userId: ObjectId,
  username: "admin",
  eventType: "LOGIN",
  status: "VALID",
  confidenceScore: 95.5,
  timestamp: Date,
  ipAddress: "192.168.1.1",
  createdAt: Date
}
```

---

## 🧪 TESTING SIGNUP & LOGIN

### Test 1: Signup New User
1. Go to `http://localhost:5176/signup`
2. Enter:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `Test@12345`
3. Click Signup
4. Check MongoDB: New user document created with hashed password

### Test 2: Login with New User
1. Go to `http://localhost:5176/login`
2. Enter:
   - Username: `testuser`
   - Password: `Test@12345`
3. Click Login
4. Should see dashboard
5. Check console: JWT token received

### Test 3: Login with Admin
1. Go to `http://localhost:5176/login`
2. Enter:
   - Username: `admin`
   - Password: `Admin@12345`
3. Click Login
4. Should see admin dashboard

---

## 🔍 TROUBLESHOOTING

### Issue: "MongoDB Connection Error"
**Solution**: 
- Check .env file has correct credentials
- Run: `node scripts/testConnection.js`
- Verify IP whitelist in MongoDB Atlas

### Issue: "Bad auth: Authentication failed"
**Solution**:
- Credentials in MongoDB Atlas were changed
- Update password in .env
- Contact database admin for new credentials

### Issue: "Username already taken"
**Solution**:
- Username is unique per database
- Use different username
- Or login with existing account

### Issue: "Login failed after signup"
**Solution**:
- Check password exactly (case sensitive)
- Wait 1-2 seconds after signup
- Clear browser cache and try again

---

## ⚡ ENVIRONMENT VARIABLES (.env)

```dotenv
# MongoDB Connection
MONGODB_URI=mongodb+srv://EBMS_db_user:FaceShield123!@ebms-cluster.ypeixya.mongodb.net/faceshield?retryWrites=true&w=majority&appName=EBMS-CLUSTER

# Server Port
PORT=5000
NODE_ENV=development

# Security
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_please_use_strong_string

# Frontend URL
FRONTEND_URL=http://localhost:5176

# File Uploads
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads/suspicious-faces
```

---

## 📱 SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React)                      │
│              http://localhost:5176                      │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐ │
│  │  Signup     │  │   Login      │  │   Dashboard    │ │
│  │  Page       │  │   Page       │  │   Pages        │ │
│  └────────┬────┘  └──────┬───────┘  └────────┬───────┘ │
└───────────┼──────────────┼──────────────────┼──────────┘
            │              │                  │
            │ HTTPS API    │                  │
            ▼              ▼                  │
┌──────────────────────────────────────────┐ │
│     Backend (Node.js + Express)          │ │
│          http://localhost:5000           │ │
│  ┌──────────────────────────────────┐   │ │
│  │   Authentication Routes          │   │ │
│  │  - POST /api/auth/signup         │   │ │
│  │  - POST /api/auth/login          │   │ │
│  │  - GET  /api/auth/me             │   │ │
│  └──────────────────────────────────┘   │ │
│  ┌──────────────────────────────────┐   │ │
│  │   Database Models                │   │ │
│  │  - User (with bcrypt hashing)    │   │ │
│  │  - Event                         │   │ │
│  │  - FacialEncoding                │   │ │
│  │  - SuspiciousFace                │   │ │
│  └──────────────────────────────────┘   │ │
└────────────────┬─────────────────────────┘ │
                 │                            │
                 │ MongoDB Query              │
                 ▼                            │
┌─────────────────────────────────────────┐  │
│   MongoDB Atlas (Cloud)                 │  │
│   Server: ebms-cluster.ypeixya...       │  │
│   Database: faceshield                  │  │
│   User: EBMS_db_user                    │  │
│  ┌────────────────────────────────┐    │  │
│  │ Collections:                   │    │  │
│  │ - users (with hashed pwd)      │    │  │
│  │ - events                       │    │  │
│  │ - facialencodings              │    │  │
│  │ - suspiciousfaces              │    │  │
│  └────────────────────────────────┘    │  │
└─────────────────────────────────────────┘  │
                                             │
       Frontend JWT Storage ←────────────────┘
```

---

## ✨ KEY FEATURES WORKING

- ✅ User Signup with validation
- ✅ Password hashing (Bcryptjs)
- ✅ User Login with JWT
- ✅ Admin role distinction
- ✅ Role-based access (isAdmin field)
- ✅ Email uniqueness validation
- ✅ Username uniqueness validation
- ✅ Failed login tracking
- ✅ Last login timestamp
- ✅ CORS for frontend communication
- ✅ Environment variable protection
- ✅ Automatic collection creation

---

## 🎓 NEXT LEARNING STEPS

1. **Understand JWT**: How tokens are created and verified
2. **Try API Testing**: Use Postman to test endpoints
3. **Check Bcrypt**: Look at password hashing in UserSchema
4. **Explore Middleware**: See how auth.js middleware works
5. **Database Queries**: Understand MongoDB collections
6. **Frontend Integration**: Connect signup/login forms to API

---

## 📞 NEED HELP?

1. Check console for error messages
2. Verify database connection: `node scripts/testConnection.js`
3. Check .env file for correct values
4. Review error stack trace for details
5. Check MongoDB Atlas for data

---

**Status**: ✅ READY TO USE
**Database**: Connected & Verified
**Backend**: Running & Tested
**Frontend**: Ready to build
**Admin User**: Created Successfully

Start the servers and begin testing! 🚀
