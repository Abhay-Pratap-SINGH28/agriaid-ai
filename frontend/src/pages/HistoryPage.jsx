import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import axios from 'axios';
import { Leaf, Trash2, Eye, AlertTriangle, Clock, CheckCircle, Plus, Loader2, Calendar } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SeverityDot = ({ severity }) => {
    const colors = {
        low: 'bg-green-500',
        medium: 'bg-yellow-500',
        high: 'bg-red-500',
    };
    return (
        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors[(severity || '').toLowerCase()] || 'bg-gray-400'}`} />
    );
};

const UrgencyIcon = ({ urgency }) => {
    const icons = {
        immediate: <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
        within_week: <Clock className="w-3.5 h-3.5 text-yellow-500" />,
        monitor: <CheckCircle className="w-3.5 h-3.5 text-green-500" />,
    };
    return icons[(urgency || '').toLowerCase()] || icons.monitor;
};

const HistoryPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [diagnoses, setDiagnoses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchHistory();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchHistory = async () => {
        try {
            const sessionId = localStorage.getItem('agriaid_session_id') || '';
            const response = await axios.get(`${API}/history`, {
                params: { session_id: sessionId }
            });
            setDiagnoses(response.data);
        } catch {
            toast.error('Failed to load history');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this diagnosis?')) return;

        setDeletingId(id);
        try {
            await axios.delete(`${API}/history/${id}`);
            setDiagnoses(prev => prev.filter(d => d.id !== id));
            toast.success('Diagnosis deleted');
        } catch {
            toast.error('Failed to delete');
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-background py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 animate-fade-in-up">
                    <div>
                        <h1 className="font-outfit text-3xl sm:text-4xl font-bold text-foreground">
                            {t('history.title')}
                        </h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {diagnoses.length} {diagnoses.length === 1 ? 'diagnosis' : 'diagnoses'} found
                        </p>
                    </div>
                    <button
                        data-testid="new-diagnosis-nav-button"
                        onClick={() => navigate('/diagnose')}
                        className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-3 rounded-xl font-medium transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm min-h-[48px]"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden sm:inline">{t('history.empty.cta')}</span>
                    </button>
                </div>

                {/* Empty State */}
                {diagnoses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
                        <div className="w-28 h-28 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                            <Leaf className="w-14 h-14 text-primary" />
                        </div>
                        <h2 className="font-outfit text-2xl font-bold text-foreground mb-2">
                            {t('history.empty.title')}
                        </h2>
                        <p className="text-muted-foreground mb-8 text-center max-w-sm text-sm leading-relaxed">
                            {t('history.empty.subtitle')}
                        </p>
                        <button
                            data-testid="start-diagnosis-button"
                            onClick={() => navigate('/diagnose')}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-4 rounded-2xl transition-all hover:scale-105 active:scale-95 min-h-[56px]"
                        >
                            {t('history.empty.cta')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {diagnoses.map((diag, i) => (
                            <div
                                key={diag.id}
                                data-testid={`history-card-${diag.id}`}
                                onClick={() => navigate(`/result/${diag.id}`, { state: { diagnosis: diag } })}
                                className={`bg-card rounded-3xl border border-border overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300 animate-fade-in-up stagger-${Math.min(i + 1, 6)}`}
                            >
                                {/* Thumbnail */}
                                {diag.image_thumbnail ? (
                                    <div className="relative">
                                        <img
                                            src={`data:image/jpeg;base64,${diag.image_thumbnail}`}
                                            alt="Leaf thumbnail"
                                            className="w-full h-48 object-cover"
                                            data-testid={`history-thumb-${diag.id}`}
                                        />
                                        <div className="absolute top-3 right-3">
                                            <UrgencyIcon urgency={diag.urgency} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full h-48 bg-secondary flex items-center justify-center">
                                        <Leaf className="w-12 h-12 text-muted-foreground" />
                                    </div>
                                )}

                                <div className="p-4">
                                    {/* Severity + Date */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <SeverityDot severity={diag.severity} />
                                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                {t(`severity.${(diag.severity || 'medium').toLowerCase()}`)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {formatDate(diag.created_at)}
                                        </div>
                                    </div>

                                    {/* Disease & Crop */}
                                    <h3
                                        className="font-outfit font-bold text-foreground mb-0.5 truncate"
                                        data-testid={`history-disease-${diag.id}`}
                                    >
                                        {diag.disease_name}
                                    </h3>
                                    <p className="text-sm text-primary font-medium mb-4 truncate">
                                        {diag.crop_name}
                                    </p>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button
                                            data-testid={`view-report-${diag.id}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/result/${diag.id}`, { state: { diagnosis: diag } });
                                            }}
                                            className="flex-1 flex items-center justify-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary py-2.5 rounded-xl text-sm font-medium transition-all min-h-[40px]"
                                        >
                                            <Eye className="w-4 h-4" />
                                            {t('history.viewReport')}
                                        </button>
                                        <button
                                            data-testid={`delete-diagnosis-${diag.id}`}
                                            onClick={(e) => handleDelete(diag.id, e)}
                                            disabled={deletingId === diag.id}
                                            className="p-2.5 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-xl transition-all min-h-[40px] min-w-[40px] flex items-center justify-center"
                                            title={t('history.delete')}
                                        >
                                            {deletingId === diag.id
                                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                                : <Trash2 className="w-4 h-4" />
                                            }
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryPage;
