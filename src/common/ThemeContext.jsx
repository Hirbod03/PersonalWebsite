import { createContext, useContext, useEffect, useState } from 'react'

// Create a context for the theme
const ThemeContext = createContext()

// Custom hook to use the ThemeContext
export const useTheme = () => useContext(ThemeContext);

// ThemeProvider component to wrap the app and provide theme state
export const ThemeProvider = ({children}) => {
    // The script in index.html has already picked the theme: the saved one, or else the device's
    const [theme, setTheme] = useState(() => document.body.dataset.theme)

    // Update the document when the theme changes
    useEffect(() => {
        document.body.setAttribute('data-theme', theme)
        document.documentElement.style.colorScheme = theme
        // Keep the mobile browser chrome in step with the page background
        document.querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', theme === 'dark' ? '#0c0d0f' : '#f5f4ef')
    }, [theme])

    // Switch between light and dark. Only saved here, so the site follows the device until someone chooses.
    const toggleTheme = () => {
        const next = theme === 'light' ? 'dark' : 'light'
        setTheme(next)
        try { localStorage.setItem('theme', next) } catch { /* storage unavailable */ }
    }

    // Provide the theme and toggle function to children
    return (
        <ThemeContext.Provider value={{theme, toggleTheme}}>
            {children}
        </ThemeContext.Provider>
    )
}
