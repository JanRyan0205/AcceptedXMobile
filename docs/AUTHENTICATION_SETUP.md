# Mobile App Authentication Setup

This mobile app now has authentication integrated with your BackendLogoLife backend, using the same patterns as your web version (AcceptedX).

## What Was Implemented

### 1. API Service Layer (`src/services/api.ts`)
- Axios-based HTTP client similar to web version
- Token management using AsyncStorage (mobile equivalent of cookies)
- Automatic token refresh on 401 errors
- Request/response interceptors

### 2. Authentication Context (`src/contexts/AuthContext.tsx`)
- React Context for managing auth state
- Login, register, and Google login functions
- User state management
- Loading states for all auth operations

### 3. Connected Login Screen
- Updated `LoginScreen.tsx` to use the auth context
- Form validation
- Loading indicators
- Error handling with alerts

## Setup Instructions

### Step 1: Install Required Dependencies

The following dependencies are already in your package.json:
```bash
npm install axios @react-native-async-storage/async-storage
```

### Step 2: Configure Backend URL

Edit `src/config/api.config.ts` and set your backend URL:

```typescript
export const API_CONFIG = {
  // For Android Emulator
  BASE_URL: 'http://10.0.2.2:3000',

  // For iOS Simulator (use localhost)
  // BASE_URL: 'http://localhost:3000',

  // For physical device (use your computer's IP)
  // BASE_URL: 'http://192.168.1.100:3000',

  // For production
  // BASE_URL: 'https://your-api.com',
};
```

**Finding Your Computer's IP Address:**
- Windows: Run `ipconfig` in CMD, look for IPv4 Address
- Mac/Linux: Run `ifconfig` or `ip addr`

### Step 3: Update Backend for Mobile

Your backend currently uses httpOnly cookies (which don't work well with mobile). You need to add token-based auth for mobile clients.

**Option 1: Modify existing endpoints** (Recommended)

Update `BackendLogoLife/controllers/authV2.js` to detect mobile clients and return tokens:

```javascript
// In loginUser function (around line 1330)
exports.loginUser = async (req, res) => {
  // ... existing code ...

  // After successful authentication
  const tokenPayload = {
    _id: user._id,
    email: user.email,
    role: 'user'
  };

  // Check if request is from mobile (you can use a header)
  const isMobile = req.headers['x-client-type'] === 'mobile';

  if (isMobile) {
    // For mobile: return tokens in response body
    const accessToken = jwt.sign(tokenPayload, process.env.SECRET, { expiresIn: '1d' });
    const refreshToken = jwt.sign(tokenPayload, process.env.SECRET, { expiresIn: '7d' });

    return res.json({
      response: "success",
      message: "Login successful",
      responseVal: 1,
      data: userData_result,
      role: userData_result.role,
      token: accessToken,
      refreshToken: refreshToken
    });
  } else {
    // For web: use existing cookie-based approach
    TokenManager.generateTokenPair(res, tokenPayload);
    // ... rest of existing code
  }
};
```

**Option 2: Add mobile-specific middleware**

Add a header to all mobile requests:
```typescript
// In src/services/api.ts
apiClient.defaults.headers.common['x-client-type'] = 'mobile';
```

### Step 4: Test Authentication

1. Make sure your backend is running:
```bash
cd BackendLogoLife
npm start
```

2. Run your mobile app:
```bash
cd frontend
npm start
# Then press 'a' for Android or 'i' for iOS
```

3. Try logging in with existing credentials from your database

## Authentication Flow

### Login Flow
1. User enters email/password
2. App calls `login(email, password)` from `useAuth()`
3. API request sent to `POST /auth/get-started`
4. Backend validates credentials
5. Backend returns user data + tokens
6. Tokens stored in AsyncStorage
7. User state updated in AuthContext
8. App navigates to home screen

### Auto-Login on App Start
1. App loads
2. `AuthProvider` checks for stored tokens in AsyncStorage
3. If tokens exist, calls `/auth/me` to verify
4. If valid, user state is restored
5. User stays logged in

### Token Refresh
1. API request returns 401 (Unauthorized)
2. Interceptor catches the error
3. Attempts to refresh token using stored refresh token
4. If successful, retries original request
5. If failed, clears tokens and logs user out

## File Structure

```
frontend/
├── src/
│   ├── config/
│   │   └── api.config.ts          # API configuration
│   ├── contexts/
│   │   └── AuthContext.tsx        # Auth state management
│   ├── services/
│   │   └── api.ts                 # HTTP client & token management
│   └── features/
│       └── auth/
│           ├── LoginScreen.tsx    # Login UI (connected to backend)
│           └── components/
│               ├── AuthForm.tsx
│               ├── AuthHeader.tsx
│               ├── AuthTabs.tsx
│               └── SocialLogin.tsx
└── app/
    └── _layout.tsx                # Wrapped with AuthProvider
```

## Usage in Components

```typescript
import { useAuth } from '../../contexts/AuthContext';

function MyComponent() {
  const {
    user,              // Current user data
    login,             // Login function
    logout,            // Logout function
    isLoggingIn,       // Loading state
    isInitialized      // Auth initialization complete
  } = useAuth();

  // Check if user is logged in
  if (!user) {
    return <Text>Please log in</Text>;
  }

  return <Text>Welcome {user.user_data?.first_name}!</Text>;
}
```

## Next Steps

### Implement Google Sign-In
Google OAuth for mobile requires different setup than web:
1. Install `expo-auth-session` or `@react-native-google-signin/google-signin`
2. Configure Google Console for mobile app
3. Implement Google login flow
4. Update `SocialLogin.tsx` component

### Add Registration
Update the signup tab to call the `register()` function from `useAuth()`.

### Protect Routes
Create a protected route wrapper that checks authentication:

```typescript
// src/components/ProtectedRoute.tsx
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isInitialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !user) {
      router.replace('/auth/login');
    }
  }, [user, isInitialized]);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
```

## Troubleshooting

### "Network Error" or "Connection Refused"
- Check if backend is running
- Verify BASE_URL in `api.config.ts`
- For Android Emulator, use `10.0.2.2` not `localhost`
- For physical device, make sure phone and computer are on same network

### "401 Unauthorized"
- Check if backend is returning tokens for mobile clients
- Verify tokens are being stored in AsyncStorage
- Check if Authorization header is being sent

### Tokens not persisting
- Check AsyncStorage permissions
- Clear app data and try again
- Verify `initializeAuth()` is being called on app start

## API Endpoints Used

- `POST /auth/get-started` - Email/password login
- `POST /auth/login-google` - Google OAuth login
- `POST /auth/register-user` - User registration
- `POST /auth/register-google` - Google OAuth registration
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/logout` - Logout (clear server-side sessions)
- `GET /auth/me` - Get current authenticated user

## Security Notes

- Tokens are stored in AsyncStorage (encrypted on iOS, less secure on Android)
- Always use HTTPS in production
- Implement proper token expiration
- Add biometric authentication for extra security
- Consider using Expo SecureStore for sensitive data

## Resources

- [Web Version Auth Code](../AcceptedX/AppRefactor/src/contexts/AuthContexts.tsx)
- [Backend Auth Controller](../BackendLogoLife/controllers/authV2.js)
- [Axios Documentation](https://axios-http.com/)
- [AsyncStorage Documentation](https://react-native-async-storage.github.io/async-storage/)
