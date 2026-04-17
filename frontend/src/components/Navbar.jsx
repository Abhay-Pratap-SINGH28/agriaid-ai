import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { Moon, Sun, Globe, Menu, X, Leaf } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'mr', label: 'मराठी' },
    { code: 'bn', label: 'বাংলা' },
];

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navLinks = [
        { path: '/', label: t('nav.home'), testid: 'nav-home' },
        { path: '/diagnose', label: t('nav.diagnose'), testid: 'nav-diagnose' },
        { path: '/history', label: t('nav.history'), testid: 'nav-history' },
    ];

    return (
        <nav className="sticky top-0 z-50 backdrop-blur-xl bg-background/90 border-b border-border/50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group" data-testid="nav-logo">
                        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
                            <Leaf className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-outfit font-bold text-xl text-foreground">AgriAid</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                data-testid={link.testid}
                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                                    location.pathname === link.path
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                        {/* Language Selector */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-xl"
                                    data-testid="language-selector"
                                    title="Select Language"
                                >
                                    <Globe className="w-5 h-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                                {LANGUAGES.map(lang => (
                                    <DropdownMenuItem
                                        key={lang.code}
                                        data-testid={`lang-option-${lang.code}`}
                                        onClick={() => setLanguage(lang.code)}
                                        className={`cursor-pointer font-noto ${language === lang.code ? 'bg-primary/10 text-primary font-semibold' : ''}`}
                                    >
                                        {lang.label}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Dark Mode Toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-xl"
                            onClick={toggleTheme}
                            data-testid="dark-mode-toggle"
                            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                        >
                            {theme === 'dark'
                                ? <Sun className="w-5 h-5 text-yellow-500" />
                                : <Moon className="w-5 h-5" />
                            }
                        </Button>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden rounded-xl"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            data-testid="mobile-menu-toggle"
                        >
                            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden py-3 border-t border-border animate-fade-in">
                        {navLinks.map(link => (
                            <Link
                                key={link.path}
                                to={link.path}
                                data-testid={`mobile-${link.testid}`}
                                className={`flex items-center py-3 px-2 rounded-xl text-sm font-medium transition-colors ${
                                    location.pathname === link.path
                                        ? 'text-primary bg-primary/5'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
