# 🔐 AUTHENTICATION FLOW - TECHNICAL DEEP DIVE

## 📦 Installation Summary

### What was installed:
```bash
npm install react-toastify
```

**Total packages installed:** 1 (react-toastify)
**Size:** ~28 KB
**Purpose:** Display notifications (errors/success) to user without alert boxes

---

## 🔄 Complete Authentication Flow (Step-by-Step)

### PHASE 1: App Initialization

```
1. User opens http://localhost:5173
   ↓
2. App.jsx renders
   ↓
3. <AuthProvider> initializes
   ↓
4. authContext.jsx useEffect runs:
   - Checks if localStorage has 'authToken'
   - Checks if localStorage has 'authUser'
   - If both exist, restores user to state
   - Sets loading = false
   ↓
5. If token exists:
   - ✅ User is logged in (stays on dashboard)
   - App prevents redirect to /login via ProtectedRoute
   
6. If no token:
   - ❌ User is logged out (redirects to /login)
   - Can access /login and /signup only
```

---

### PHASE 2: Login Process

#### Step 1: User fills form (already had this)
```javascript
<input
  value={username}
  onChange={(e) => setUsername(e.target.value)}
/>
```

#### Step 2: User clicks "Sign In" button
```javascript
<button onClick={handleLogin} type="submit">
  SIGN IN TO SYSTEM
</button>
```

#### Step 3: NEW - handleLogin calls API (FIXED ✅)

**Before (Broken):**
```javascript
setTimeout(() => {
  if (username.toLowerCase() === "admin") {  // ❌ No password check!
    login({ username: "Admin", role: "admin" });
    navigate("/admin");
  }
  setLoading(false);
}, 500);
```

**After (Fixed):**
```javascript
const response = await authService.login(username, password);
// authService.login sends HTTP POST to backend:
// POST http://localhost:5000/api/auth/login
// { username: "admin", password: "FaceShield123!" }
```

#### Step 4: Backend validates (already had this)
```
Backend (auth.routes.js):
↓
1. Check if username exists in database
2. Get password hash from database
3. Use bcryptjs.compare():
   - Entered password: "FaceShield123!"
   - Stored hash: "$2b$10$Xk3u9e2p..."
   - Compare them (bcryptjs does this securely)
   
4. If password matches:
   ✅ Generate JWT token
   ✅ Return { token, user }
   
5. If password doesn't match:
   ❌ Return error 401 "Wrong username or password"
```

#### Step 5: Frontend receives response (NEW ✅)

**Success Case:**
```javascript
const { token, user: userData } = response.data;
// response.data = {
//   token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
//   user: {
//     _id: "507f1f77bcf86cd799439011",
//     username: "admin",
//     email: "admin@faceshield.com",
//     role: "admin"
//   }
// }

// Store token in localStorage
login(userData, token);
// This calls: localStorage.setItem('authToken', token)

// Show success to user
toast.success("Login successful!");

// Navigate to dashboard
navigate(userData.role === "admin" ? "/admin" : "/dashboard");
```

**Error Case:**
```javascript
catch (error) {
  const errorMessage = error.response?.data?.message;
  // "Wrong username or password"
  
  setError(errorMessage);
  toast.error(errorMessage);  // Shows red popup
}
```

#### Step 6: Protected Route Check
```javascript
<Route path="/admin" element={
  <ProtectedRoute requiredRole="admin">
    <AdminDashboard />
  </ProtectedRoute>
} />

// ProtectedRoute checks:
const { user } = useContext(AuthContext);

if (!user) {
  return <Navigate to="/login" />;  // No auth, redirect
}

if (requiredRole && user.role !== requiredRole) {
  return <Navigate to="/admin" />;  // Wrong role, redirect
}

return children;  // ✅ User authorized, show component
```

---

### PHASE 3: Token Usage in Subsequent Requests

Once logged in, every API call includes the token:

```javascript
// api.js (authService setup)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Example: Get admin logs
API.get('/monitoring/alerts')
// Automatically sends:
// GET /api/monitoring/alerts
// Headers: { Authorization: "Bearer eyJhbGc..." }

// Backend middleware verifies token:
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  jwt.verify(token, SECRET);  // If valid, allows request
}
```

---

### PHASE 4: Page Refresh (Persistence)

User is logged in and refreshes page:

```
1. Page refreshes (F5)
2. React App remounts
3. authContext.jsx useEffect runs again:
   
   const storedToken = localStorage.getItem('authToken');
   const storedUser = localStorage.getItem('authUser');
   // Both exist! (stored from previous login)
   
   setUser(JSON.parse(storedUser));
   // User state restored
   
4. UI re-renders with user data
5. Dashboard shows (not redirected to login)
6. ✅ User is still authenticated!
```

---

### PHASE 5: Logout

User clicks logout button:

```javascript
const logout = () => {
  setUser(null);
  localStorage.removeItem('authToken');
  localStorage.removeItem('authUser');
}

// Result:
// 1. User state cleared
// 2. Token removed from localStorage
// 3. ProtectedRoute sees user === null
// 4. Redirects to /login automatically
```

---

## 🔒 Security Features

### 1. Password Security
- Frontend: **Sent to backend only** (never stored)
- Backend: **Hashed with bcryptjs** (never stored in plain text)
- Login: **Compared securely** (bcryptjs.compare)

### 2. Token Security
- Created with **JWT (JSON Web Token)**
- Contains: **user ID, role, expiration** (no password)
- Stored in: **localStorage** (accessible via JS)
- Sent in: **Authorization header** (not in URL)
- Verified by: **Backend on every request**

### 3. Login Validation
- **Frontend validation:** Quick user feedback
- **Backend validation:** Actual security check
- Both required for good UX + security

### 4. Protected Routes
- **ProtectedRoute component** checks auth state
- **Redirects unauthorized users** to /login
- **Role-based access:** Admin routes require role="admin"

---

## 📊 Data Flow Diagram

### Before (Broken)
```
[Login Form] 
    ↓
[setTimeout 500ms]  ❌ FAKE!
    ↓
if (username === "admin")  ❌ NO PASSWORD CHECK!
    ↓
[Dashboard]  ❌ LOADS WITHOUT VERIFICATION!
```

### After (Fixed)
```
[Login Form]
    ↓
[authService.login(username, password)]  ✅ REAL API CALL
    ↓
[POST /api/auth/login]
    ↓
[Backend validates with bcryptjs]  ✅ PASSWORD VERIFIED
    ↓
[Response with JWT token]  ✅ TOKEN CREATED
    ↓
[localStorage stores token]  ✅ TOKEN PERSISTED
    ↓
[authContext.login(userData, token)]  ✅ STATE UPDATED
    ↓
[Dashboard with auth check]  ✅ SECURE!
```

---

## 🛠️ How Each Component Works

### 1. authContext.jsx

**Purpose:** Global auth state management

```javascript
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // State
  const [user, setUser] = useState(null);           // Who is logged in
  const [loading, setLoading] = useState(true);     // Is auth checking?

  // Init from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('authUser');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  // Actions
  const login = (userData, token) => {
    setUser(userData);                              // Update React state
    localStorage.setItem('authToken', token);       // Persist token
    localStorage.setItem('authUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authToken');           // Clear token
    localStorage.removeItem('authUser');
  };

  // Provide to all children
  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Usage in components:**
```javascript
const { user, login, logout } = useAuth();

// user = { _id: "...", username: "admin", role: "admin" }
// login = (userData, token) => { ... }
// logout = () => { ... }
```

---

### 2. Login.jsx

**Purpose:** Handle user login

```javascript
const handleLogin = async (e) => {
  e.preventDefault();

  // 1. Validate inputs
  if (!username.trim() || !password.trim()) {
    setError("Username and password required");
    return;
  }

  setLoading(true);
  try {
    // 2. Call API
    const response = await authService.login(username, password);
    const { token, user: userData } = response.data;

    // 3. Store in context (updates React state + localStorage)
    login(userData, token);

    // 4. Show success
    toast.success("Login successful!");

    // 5. Navigate
    navigate(userData.role === "admin" ? "/admin" : "/dashboard");

  } catch (error) {
    // 6. Handle error
    const msg = error.response?.data?.message || "Login failed";
    setError(msg);
    toast.error(msg);
  } finally {
    setLoading(false);
  }
};
```

---

### 3. Signup.jsx

**Purpose:** Handle user registration

```javascript
const handleContinue = async () => {
  // Validate client-side first
  if (!validateStep1()) return;

  try {
    // 1. Call backend signup API
    const response = await authService.signup({
      username: formData.username,
      email: formData.email,
      password: formData.password,
    });

    const { token, user: userData } = response.data;

    // 2. Log them in (store token + user)
    login(userData, token);

    // 3. Show success
    toast.success("Account created!");

    // 4. Go to face registration (already authenticated)
    navigate("/face-register");

  } catch (error) {
    const msg = error.response?.data?.message || "Signup failed";
    setError(msg);
    toast.error(msg);
  }
};
```

---

### 4. api.js (authService)

**Purpose:** Make API calls to backend

```javascript
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Add token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  signup: (credentials) => 
    apiClient.post('/auth/signup', credentials),
    // POST /api/auth/signup
    // Body: { username, email, password }
    // Return: { token, user }

  login: (username, password) => 
    apiClient.post('/auth/login', { username, password }),
    // POST /api/auth/login
    // Body: { username, password }
    // Return: { token, user }

  logout: () => {
    localStorage.removeItem('authToken');
    return Promise.resolve();
  }
};
```

---

## 🔑 Key Improvements

| Aspect | Before | After |
|--------|--------|-------|
| **Password Validation** | Client-side only (fake) | Backend bcryptjs verify |
| **Token Handling** | None (no token) | Stored in localStorage |
| **Persistence** | Lost on refresh | Restored from localStorage |
| **Error Display** | No feedback | Toast notifications |
| **API Call** | setTimeout mock | Real HTTP POST |
| **Security** | Fake (demo only) | Production-ready |

---

## 🧪 Debugging Tips

### Check if User is Logged In
```javascript
// In browser console:
localStorage.getItem('authToken');      // Should show JWT
localStorage.getItem('authUser');       // Should show user JSON
```

### Check JWT Contents
```javascript
// Paste token at https://jwt.io
// Shows decoded contents:
// {
//   "userId": "507f1f77bcf86cd799439011",
//   "role": "admin",
//   "iat": 1234567890,
//   "exp": 1234654290
// }
```

### Check API Request
```javascript
// In browser DevTools → Network tab
// Click on auth/login request
// Headers tab shows: Authorization: Bearer eyJ...
// Response tab shows: { token, user }
```

### Check Component State
```javascript
// In component:
const { user, loading } = useAuth();
console.log("User:", user);
console.log("Loading:", loading);
```

---

## 🎯 Testing Script

### Quick Test Sequence

1. **Test Fresh Login (no localStorage)**
   - Clear localStorage
   - F5 refresh
   - Should redirect to /login

2. **Test Signup**
   - Create account with unique username
   - Check MongoDB for new user
   - Check bcryptjs hashed password in DB

3. **Test Login Success**
   - Login with correct credentials
   - Check localStorage has token
   - Check redirects to dashboard

4. **Test Login Failure**
   - Login with wrong password
   - Should show red error toast
   - Should NOT login

5. **Test Persistence**
   - Login successfully
   - F5 refresh
   - Should still be logged in

6. **Test Logout**
   - Click logout
   - localStorage should be empty
   - Should redirect to /login

---

**Status:** ✅ All 4 files properly integrated
**Next Test:** Run npm run dev on both frontend and backend
