import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import LandingPage from '@/pages/LandingPage';
import DiagnosePage from '@/pages/DiagnosePage';
import ResultPage from '@/pages/ResultPage';
import HistoryPage from '@/pages/HistoryPage';
import { Toaster } from 'sonner';
import '@/App.css';

function App() {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <BrowserRouter>
                    <div className="min-h-screen bg-background text-foreground">
                        <Navbar />
                        <main>
                            <Routes>
                                <Route path="/" element={<LandingPage />} />
                                <Route path="/diagnose" element={<DiagnosePage />} />
                                <Route path="/result/:id" element={<ResultPage />} />
                                <Route path="/history" element={<HistoryPage />} />
                            </Routes>
                        </main>
                    </div>
                    <Toaster richColors position="top-center" closeButton />
                </BrowserRouter>
            </LanguageProvider>
        </ThemeProvider>
    );
}

export default App;
