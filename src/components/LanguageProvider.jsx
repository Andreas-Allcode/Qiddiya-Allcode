import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from '@/api/entities';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [isLanguageLoaded, setIsLanguageLoaded] = useState(false);

  useEffect(() => {
    // Load saved language preference on initial app load
    async function loadSavedLanguage() {
      try {
        const user = await User.me();
        if (user?.settings?.language) {
          setLanguage(user.settings.language);
        }
      } catch (error) {
        // User not logged in, default to 'en'
        console.log("User not logged in, using default language.");
      } finally {
        setIsLanguageLoaded(true);
      }
    }
    loadSavedLanguage();
  }, []); // Run only once on mount

  useEffect(() => {
    // This effect applies the direction attribute whenever language changes
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [language]);

  const value = { language, setLanguage };
  
  // Don't render children until the language has been loaded to prevent a layout flash
  if (!isLanguageLoaded) {
    return null; // Or a full-page loader
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === null) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}