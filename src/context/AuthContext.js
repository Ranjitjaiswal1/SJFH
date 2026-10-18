import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem('token'))

    useEffect(() => {
        const u = localStorage.getItem('user')
        if (u) setUser(JSON.parse(u))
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
