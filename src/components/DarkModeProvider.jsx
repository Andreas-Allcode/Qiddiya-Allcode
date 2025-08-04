import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from '@/api/entities';

const DarkModeContext = createContext(null);

export function DarkModeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load saved dark mode preference on initial app load
    async function loadDarkModePreference() {
      try {
        const user = await User.me();
        if (user?.settings?.darkMode) {
          setIsDarkMode(user.settings.darkMode);
        }
      } catch (error) {
        // User not logged in, default to light mode
        console.log("User not logged in, using light mode.");
      } finally {
        setIsLoaded(true);
      }
    }
    loadDarkModePreference();
  }, []);

  useEffect(() => {
    // Apply dark mode class to document
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    
    // Save to database
    try {
      const user = await User.me();
      const currentSettings = user?.settings || {};
      await User.updateMyUserData({ 
        settings: { 
          ...currentSettings, 
          darkMode: newMode 
        } 
      });
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }
  };

  const value = { isDarkMode, toggleDarkMode };
  
  // Don't render children until the preference has been loaded
  if (!isLoaded) {
    return null;
  }

  return (
    <DarkModeContext.Provider value={value}>
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  const context = useContext(DarkModeContext);
  if (context === null) {
    throw new Error('useDarkMode must be used within a DarkModeProvider');
  }
  return context;
}