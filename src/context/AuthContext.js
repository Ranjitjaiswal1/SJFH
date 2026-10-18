import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem('token'))

    useEffect(() => {
        try {
            const u = localStorage.getItem('user')
            if (u && u !== 'undefined' && u !== 'null') setUser(JSON.parse(u))
        } catch (e) {
            console.warn('AuthContext: failed to parse user from localStorage', e)
            localStorage.removeItem('user')
        }
    }, [])

    const login = (userData, tok) => {
        setUser(userData)
        setToken(tok)
        localStorage.setItem('user', JSON.stringify(userData))
        localStorage.setItem('token', tok)
    }

    const logout = () => {
        setUser(null)
        setToken(null)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
    }

    const isAdmin = user && user.role === 'admin'

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAdmin }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
