import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * The one connection to Supabase (database, sign-in, photo storage).
 *
 * The URL and the publishable key come from the `.env` file (see
 * docs/04-phase-2.md). Both are SAFE to ship inside the app: the
 * publishable key only lets people do what the database's security rules
 * (RLS) allow, which is "read and change your own rows". Never put the
 * secret / service-role key here.
 *
 * If they're missing, the app runs in PREVIEW MODE with sample data, so
 * the design can still be shown without an account.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        // Keeps you signed in between app launches. On Android this is
        // the app's private storage, which other apps can't read.
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        // Only the browser preview receives sign-in results in its URL.
        detectSessionInUrl: Platform.OS === 'web',
        // PKCE: the safest sign-in flow for apps. The code Google sends
        // back is useless without a secret this phone made for itself.
        flowType: 'pkce',
      },
    })
  : null;

// On phones, only refresh the sign-in token while the app is open.
// (Supabase's recommended setup for React Native.)
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
