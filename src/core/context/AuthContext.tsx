import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.ts';
import { userProfileService } from '../services/userProfileService.ts';
import { AppUser, AuthContextType } from '../types/auth.types.ts';

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;

    const unsubscribeAuth = authService.subscribeToAuthState(
      (authUser) => {
        if (authUser) {
          // Set initial user snapshot from Auth
          setUser(authUser);

          // Subscribe to backend profile updates for live avatar and username changes.
          unsubscribeUserDoc = userProfileService.subscribeToUserDoc(authUser.uid, (docData) => {
            setUser({
              uid: authUser.uid,
              email: authUser.email,
              displayName: docData.displayName || authUser.displayName,
              photoURL: docData.photoURL || authUser.photoURL,
              authProvider: authUser.authProvider,
            });
          });
        } else {
          if (unsubscribeUserDoc) {
            unsubscribeUserDoc();
            unsubscribeUserDoc = null;
          }
          setUser(null);
        }
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
