import { createContext, useContext, useState } from 'react';
import translations from '@/translations';

const LanguageContext = createContext({});

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('agriaid_language') || 'en';
    });

    const handleSetLanguage = (lang) => {
        setLanguage(lang);
        localStorage.setItem('agriaid_language', lang);
    };

    const t = (key) => {
        const lang = translations[language] || translations['en'];
        const keys = key.split('.');
        let value = lang;
        for (const k of keys) {
            if (value === undefined || value === null) break;
            value = value[k];
        }
        if (value === undefined || value === null) {
            const en = translations['en'];
            let fallback = en;
            for (const k of keys) {
                if (fallback === undefined || fallback === null) break;
                fallback = fallback[k];
            }
            return fallback || key;
        }
        return value;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
