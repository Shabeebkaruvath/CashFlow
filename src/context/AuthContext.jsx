import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, getRedirectResult } from "firebase/auth";
import { auth, isFirebaseConfigured } from "../firebase/firebase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth && isFirebaseConfigured));
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (!auth || !isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    try {
      if (sessionStorage.getItem("authRedirectAttempt") === "true") {
        sessionStorage.removeItem("authRedirectAttempt");
        getRedirectResult(auth)
          .then((result) => {
            if (result?.user) {
              setUser(result.user);
            }
          })
          .catch((error) => {
            console.error("Redirect result error:", error);
          });
      }
    } catch {
      // sessionStorage may be blocked in restricted contexts
    }

    const unsubscribe = onAuthStateChanged(auth, (userData) => {
      setUser(userData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshUser = useCallback(() => {
    if (auth?.currentUser) {
      setUser(auth.currentUser);
      setVersion((v) => v + 1);
    }
  }, []);

  const logout = async () => {
    if (!auth) return;
    try {
      await auth.signOut();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
