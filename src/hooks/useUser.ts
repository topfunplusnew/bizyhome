// import { useState, useEffect } from 'react';
// import clientHttpApi from '@/lib/clientHttpApi';
// import Cookies from 'js-cookie';
// import { eventManager } from '@/lib/eventManager';

// interface User {
//   id: string;
//   name: string;
//   avatar?: string;
//   introduction?: string;
// }

// // Assuming your API response structure looks like this
// interface ApiResponse {
//   success: boolean;
//   data?: {
//       data: User
//   }; // Adjust based on your actual API response structure
// }

// const USER_CACHE_KEY = 'bizy_user_cache';

// export const useUser = () => {
//   // Initialize state from localStorage
//   const [isAuthenticated, setIsAuthenticated] = useState(() => {
//     const cachedUser = localStorage.getItem(USER_CACHE_KEY);
//     return !!cachedUser; // Check if cached user exists
//   });
//   const [user, setUser] = useState<User | null>(() => {
//     const cachedUser = localStorage.getItem(USER_CACHE_KEY);
//     try {
//       return cachedUser ? JSON.parse(cachedUser) : null;
//     } catch (error) {
//       console.error("Error parsing cached user data:", error);
//       localStorage.removeItem(USER_CACHE_KEY); // Clear invalid cache
//       return null;
//     }
//   });

//   const checkAuth = async () => {
//     const authToken = Cookies.get('auth_token');
//     // console.log('authToken:', authToken); // Keep logging if needed

//     if (!authToken) {
//       // console.log('No auth token found'); // Keep logging if needed
//       if (isAuthenticated) setIsAuthenticated(false);
//       if (user) setUser(null);
//       localStorage.removeItem(USER_CACHE_KEY); // Clear cache on logout/token expiry
//       return;
//     }

//     try {
//       // console.log('Fetching user metadata...'); // Keep logging if needed
//       // Use the correct type based on your actual API response
//       const response = await clientHttpApi.get<ApiResponse>('/api/user/metadata');
//       // console.log('User metadata response:', response); // Keep logging if needed

//       // Use the correct path to access user data based on your API response structure
//       const userData = response?.data?.data;

//       if (response.success && userData) {
//         // console.log('User authenticated:', userData); // Keep logging if needed
//         if (!isAuthenticated) setIsAuthenticated(true);
//         setUser(userData);
//         // Update localStorage with fresh data
//         localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
//       } else {
//         // console.log('Authentication failed: No user data or success false'); // Keep logging if needed
//         if (isAuthenticated) setIsAuthenticated(false);
//         if (user) setUser(null);
//         localStorage.removeItem(USER_CACHE_KEY); // Clear cache on auth failure
//       }
//     } catch (error) {
//       console.error('Error fetching user metadata:', error);
//       if (isAuthenticated) setIsAuthenticated(false);
//       if (user) setUser(null);
//       localStorage.removeItem(USER_CACHE_KEY); // Clear cache on error
//     }
//   };

//   useEffect(() => {
//     // Initial check - no need to call checkAuth immediately if cache exists
//     // checkAuth(); // We rely on cache initially, API check runs via events or periodically if needed

//     // Optional: You might want to run checkAuth once on mount regardless of cache,
//     // to verify/refresh the cached data sooner.
//     checkAuth();

//     const handleUserUpdate = () => {
//       checkAuth();
//     };
//     eventManager.on('user:update', handleUserUpdate);

//     const handleAuthTokenChange = () => {
//       // When auth token changes (e.g., login/logout in another tab), re-check.
//       checkAuth();
//     };
//     // This assumes you have an event 'auth:change' emitted when the cookie might have changed.
//     // If not, you might need a different mechanism or keep the periodic check.
//     eventManager.on('auth:change', handleAuthTokenChange);

//     // Cleanup listeners on unmount
//     return () => {
//       eventManager.off('user:update', handleUserUpdate);
//       eventManager.off('auth:change', handleAuthTokenChange);
//     };
//   }, []); // Empty dependency array ensures this runs once on mount

//   return {
//     isAuthenticated,
//     user,
//   };
// }; 