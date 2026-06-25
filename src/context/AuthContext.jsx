import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const signIn = () => setUser({ name: "Demo User" });
    const signOut = () => setUser(null);
    const loginWithMicrosoft = () => { };
    const sendOtp = () => { };
    const verifyOtp = () => { };

    return (
        <AuthContext.Provider value={{ user, signIn, signOut, loginWithMicrosoft, sendOtp, verifyOtp }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
