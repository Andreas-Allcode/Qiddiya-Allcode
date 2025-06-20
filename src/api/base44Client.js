import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "6855afc9881a9f4b3ee92dad", 
  requiresAuth: true // Ensure authentication is required for all operations
});
