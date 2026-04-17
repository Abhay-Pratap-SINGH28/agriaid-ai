import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import axios from 'axios';
import {
    ArrowLeft, AlertTriangle, CheckCircle, Clock,
    Beaker, Leaf, ShieldCheck, Wind, BarChart3, Loader2, Plus
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SeverityBadge = ({ severity, t }) => {
    const config = {
        low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
        medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
        high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
    };
    const key = (severity || 'medium').toLowerCase();
    return (
        <span data-testid="severity-badge" className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${config[key] || config.medium}`}>
            {t(`severity.${key}`)}
        </span>
    );
};

const UrgencyBadge = ({ urgency, t }) => {
    const config = {
        immediate: { cls: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400', Icon: AlertTriangle },
        within_week: { cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400', Icon: Clock },
        monitor: { cls: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400', Icon: CheckCircle },
    };
    const key = (urgency || 'monitor').toLowerCase();
    const { cls, Icon } = config[key] || config.monitor;
    return (
        <span data-testid="urgency-badge" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${cls}`}>
            <Icon className="w-3.5 h-3.5" />
            {t(`urgency.${key}`)}
        </span>
    );
};

const TreatmentList = ({ items, color }) => (
    <ul className="space-y-2.5">
        {(items || []).map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm">
                <span className={`w-5 h-5 flex-shrink-0 rounded-full text-xs flex items-center justify-center font-bold mt-0.5 ${color}`}>
                    {i + 1}
                </span>
                <span className="text-muted-foreground leading-relaxed">{item}</span>
            </li>
        ))}
    </ul>
);

const ResultPage = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [diagnosis, setDiagnosis] = useState(location.state?.diagnosis || null);
    const [loading, setLoading] = useState(!location.state?.diagnosis);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!diagnosis && id) {
            axios.get(`${API}/diagnosis/${id}`)
                .then(res => setDiagnosis(res.data))
                .catch(() => setError('Diagnosis not found'))
                .finally(() => setLoading(false));
        }
    }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">Loading diagnosis...</p>
            </div>
        </div>
    );

    if (error || !diagnosis) return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="font-outfit text-xl font-bold text-foreground">Diagnosis Not Found</h2>
            <p className="text-muted-foreground text-sm">This diagnosis may have been deleted.</p>
            <Link
                to="/diagnose"
                className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl hover:bg-primary/90 transition-all"
                data-testid="back-to-diagnose-link"
            >
                {t('result.newDiagnosis')}
            </Link>
        </div>
    );

    const confidence = Math.min(100, Math.max(0, Number(diagnosis.confidence_score) || 0));

    return (
        <div className="min-h-screen bg-background py-8 px-4 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <button
                        data-testid="back-button"
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                        <span className="text-sm font-medium">{t('result.back')}</span>
                    </button>
                    <span className="text-xs text-muted-foreground">
                        {diagnosis.created_at ? new Date(diagnosis.created_at).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'long', day: 'numeric'
                        }) : ''}
                    </span>
                </div>

                {/* Main Summary Card */}
                <div className="bg-card rounded-3xl border border-border overflow-hidden mb-5 shadow-sm animate-fade-in-up">
                    <div className="flex flex-col md:flex-row">
                        {/* Thumbnail */}
                        {diagnosis.image_thumbnail && (
                            <div className="md:w-52 flex-shrink-0">
                                <img
                                    data-testid="diagnosis-image"
                                    src={`data:image/jpeg;base64,${diagnosis.image_thumbnail}`}
                                    alt="Analyzed leaf"
                                    className="w-full h-56 md:h-full object-cover"
                                />
                            </div>
                        )}

                        {/* Summary */}
                        <div className="flex-1 p-6 sm:p-8">
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                <SeverityBadge severity={diagnosis.severity} t={t} />
                                <UrgencyBadge urgency={diagnosis.urgency} t={t} />
                            </div>

                            <p className="text-sm font-medium text-primary mb-1">{diagnosis.crop_name}</p>
                            <h1 className="font-outfit text-2xl sm:text-3xl font-bold text-foreground mb-5">
                                {diagnosis.disease_name}
                            </h1>

                            {/* Confidence Bar */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                                        <BarChart3 className="w-4 h-4 text-primary" />
                                        {t('result.confidence')}
                                    </span>
                                    <span
                                        data-testid="confidence-score"
                                        className="text-sm font-bold text-primary"
                                    >
                                        {confidence}%
                                    </span>
                                </div>
                                <Progress
                                    value={confidence}
                                    className="h-2.5"
                                    data-testid="confidence-progress"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 mb-5 shadow-sm animate-fade-in-up stagger-1">
                    <h2 className="font-outfit font-semibold text-lg text-foreground mb-3 flex items-center gap-2">
                        <Leaf className="w-5 h-5 text-primary" />
                        {t('result.description')}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed" data-testid="diagnosis-description">
                        {diagnosis.description}
                    </p>
                </div>

                {/* Environmental Conditions */}
                <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 mb-5 shadow-sm animate-fade-in-up stagger-2">
                    <h2 className="font-outfit font-semibold text-lg text-foreground mb-3 flex items-center gap-2">
                        <Wind className="w-5 h-5 text-primary" />
                        {t('result.environmental')}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed">{diagnosis.environmental_conditions}</p>
                </div>

                {/* Treatments */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                    <div className="bg-card rounded-3xl border border-border p-6 shadow-sm animate-fade-in-up stagger-3">
                        <h2 className="font-outfit font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
                            <Beaker className="w-5 h-5 text-blue-500" />
                            {t('result.chemical')}
                        </h2>
                        <div data-testid="chemical-treatments">
                            <TreatmentList
                                items={diagnosis.chemical_treatments}
                                color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                            />
                        </div>
                    </div>

                    <div className="bg-card rounded-3xl border border-border p-6 shadow-sm animate-fade-in-up stagger-4">
                        <h2 className="font-outfit font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
                            <Leaf className="w-5 h-5 text-green-600" />
                            {t('result.organic')}
                        </h2>
                        <div data-testid="organic-remedies">
                            <TreatmentList
                                items={diagnosis.organic_remedies}
                                color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                            />
                        </div>
                    </div>
                </div>

                {/* Preventive Measures */}
                <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 mb-8 shadow-sm animate-fade-in-up stagger-5">
                    <h2 className="font-outfit font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-primary" />
                        {t('result.preventive')}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="preventive-measures">
                        {(diagnosis.preventive_measures || []).map((item, i) => (
                            <div key={i} className="flex items-start gap-2.5 bg-secondary/50 rounded-xl p-3.5 text-sm">
                                <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                <span className="text-foreground leading-relaxed">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        data-testid="new-diagnosis-button"
                        onClick={() => navigate('/diagnose')}
                        className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-2xl font-outfit transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] min-h-[56px]"
                    >
                        <Plus className="w-5 h-5" />
                        {t('result.newDiagnosis')}
                    </button>
                    <button
                        data-testid="view-history-button"
                        onClick={() => navigate('/history')}
                        className="flex-1 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-bold py-4 rounded-2xl font-outfit border border-border transition-all duration-200 min-h-[56px]"
                    >
                        {t('result.viewHistory')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ResultPage;
