import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

// On the web preview, finishes a sign-in that opened in a popup.
WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext(null);

// One attempt per sign-in code. On Android both the sign-in button and the
// auth/callback screen can receive the same code at the same moment; a code
// only works once, so they share this attempt instead of racing.
const attempts = new Map();

/**
 * Trade the one-time code from Google for a signed-in session.
 * Resolves to null when you end up signed in, or to an Error.
 */
export function finishSignIn(code) {
  if (!attempts.has(code)) {
    attempts.set(
      code,
      supabase.auth.exchangeCodeForSession(code).then(async ({ error }) => {
        if (!error) return null;
        // Already used by the other path? Then you're signed in: no problem.
        const { data } = await supabase.auth.getSession();
        return data.session ? null : error;
      }),
    );
  }
  return attempts.get(code);
}

/** Where Google sends the person back after signing in. */
export function authRedirectUri() {
  // Installed app: sparkhabit://auth/callback  ·  Expo Go: exp://…/--/auth/callback
  return makeRedirectUri({ path: 'auth/callback' });
}

/** Pull the one-time code (or an error) out of the address Google returned. */
function readCallbackUrl(url) {
  const parsed = new URL(url);
  const params = parsed.searchParams;
  const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
  return {
    code: params.get('code'),
    error: params.get('error_description') || hash.get('error_description') || params.get('error'),
  };
}

/**
 * Knows who is signed in, and offers signInWithGoogle / signOut.
 * Wrap the whole app in it; read it anywhere with useAuth().
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return undefined;
    // 1. Was someone already signed in last time the app was open?
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    // 2. Keep up to date: sign in, sign out, token refreshed.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error('Sign-in isn’t set up yet (preview mode).');
    const redirectTo = authRedirectUri();

    if (Platform.OS === 'web') {
      // Browser preview: go to Google and come back to this site.
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) throw error;
      return;
    }

    // Phone: open Google's sign-in page in a secure in-app browser.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: true,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return; // closed or cancelled: nothing to do

    const { code, error: googleError } = readCallbackUrl(result.url);
    if (googleError) throw new Error(googleError);
    if (code) {
      const exchangeError = await finishSignIn(code);
      if (exchangeError) throw exchangeError;
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      // No Supabase settings: the app opens with sample data instead.
      preview: !isSupabaseConfigured,
      signInWithGoogle,
      signOut,
    }),
    [session, loading, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}

export { readCallbackUrl };
