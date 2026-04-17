import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { Upload, X, ImageIcon, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DiagnosePage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const fileInputRef = useRef(null);

    const handleFileSelect = (file) => {
        if (!file) return;
        const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            toast.error('Please upload a JPEG, PNG, or WebP image');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            toast.error('Image size must be less than 10MB');
            return;
        }
        setSelectedFile(file);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [previewUrl]);

    const removeImage = () => {
        setSelectedFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAnalyze = async () => {
        if (!selectedFile) {
            toast.error(t('diagnose.error.noImage'));
            return;
        }

        setIsAnalyzing(true);
        setLoadingStep(0);

        try {
            let sessionId = localStorage.getItem('agriaid_session_id');
            if (!sessionId) {
                sessionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
                localStorage.setItem('agriaid_session_id', sessionId);
            }

            const formData = new FormData();
            formData.append('image', selectedFile);
            formData.append('session_id', sessionId);

            setLoadingStep(1);
            await new Promise(r => setTimeout(r, 400));
            setLoadingStep(2);

            const response = await axios.post(`${API}/diagnose`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 90000,
            });

            setLoadingStep(3);
            const diagnosis = response.data;
            toast.success(t('diagnose.success'));
            navigate(`/result/${diagnosis.id}`, { state: { diagnosis } });
        } catch (err) {
            const message = err.response?.data?.detail || t('diagnose.error.failed');
            toast.error(message);
        } finally {
            setIsAnalyzing(false);
            setLoadingStep(0);
        }
    };

    const loadingSteps = [
        t('diagnose.loading.step1'),
        t('diagnose.loading.step2'),
        t('diagnose.loading.step3'),
    ];

    return (
        <div className="min-h-screen bg-background py-8 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8 animate-fade-in-up">
                    <h1 className="font-outfit text-3xl sm:text-4xl font-bold text-foreground mb-2">
                        {t('diagnose.title')}
                    </h1>
                    <p className="text-muted-foreground text-base">{t('diagnose.subtitle')}</p>
                </div>

                {/* Upload Area or Preview */}
                {!selectedFile ? (
                    <div
                        data-testid="upload-area"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`
                            border-2 border-dashed rounded-3xl p-12 sm:p-16 text-center cursor-pointer
                            flex flex-col items-center justify-center gap-4 transition-all duration-200
                            min-h-[320px] animate-fade-in
                            ${isDragging
                                ? 'border-primary bg-primary/10 scale-[1.01]'
                                : 'border-primary/40 bg-card hover:bg-primary/5 hover:border-primary'
                            }
                        `}
                    >
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-200 ${isDragging ? 'bg-primary/20 scale-110' : 'bg-primary/10'}`}>
                            <Upload className="w-12 h-12 text-primary" />
                        </div>
                        <div>
                            <p className="font-outfit font-semibold text-xl text-foreground mb-1">
                                {t('diagnose.upload.title')}
                            </p>
                            <p className="text-muted-foreground text-sm">{t('diagnose.upload.subtitle')}</p>
                        </div>
                        <span className="text-xs text-muted-foreground bg-muted px-4 py-1.5 rounded-full border border-border">
                            {t('diagnose.upload.formats')}
                        </span>
                    </div>
                ) : (
                    <div className="animate-scale-in">
                        <div className="relative bg-card rounded-3xl overflow-hidden border border-border shadow-sm">
                            <img
                                src={previewUrl}
                                alt="Selected leaf"
                                className="w-full max-h-96 object-cover"
                                data-testid="image-preview"
                            />
                            <button
                                data-testid="remove-image-button"
                                onClick={removeImage}
                                className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white rounded-full p-2 transition-all backdrop-blur-sm"
                                title="Remove image"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div className="p-4 flex items-center gap-3">
                                <ImageIcon className="w-5 h-5 text-primary flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm text-foreground truncate">{selectedFile.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {(selectedFile.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                                <button
                                    data-testid="change-image-button"
                                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                                    className="text-xs text-primary hover:underline flex-shrink-0 font-medium"
                                >
                                    {t('diagnose.button.change')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    data-testid="file-input"
                />

                {/* Photo Tips */}
                <div className="mt-5 bg-card rounded-2xl p-4 border border-border animate-fade-in stagger-1">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-medium text-sm text-foreground mb-1.5">{t('diagnose.tips.title')}</p>
                            <ul className="text-sm text-muted-foreground space-y-1">
                                <li>• {t('diagnose.tips.tip1')}</li>
                                <li>• {t('diagnose.tips.tip2')}</li>
                                <li>• {t('diagnose.tips.tip3')}</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Analyze Button */}
                <button
                    data-testid="analyze-button"
                    onClick={handleAnalyze}
                    disabled={!selectedFile || isAnalyzing}
                    className={`
                        w-full mt-5 py-5 rounded-2xl font-outfit font-bold text-lg
                        flex items-center justify-center gap-3 min-h-[64px]
                        transition-all duration-200
                        ${selectedFile && !isAnalyzing
                            ? 'bg-primary hover:bg-primary/90 text-primary-foreground hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-primary/20'
                            : 'bg-muted text-muted-foreground cursor-not-allowed'
                        }
                    `}
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 className="w-6 h-6 animate-spin" />
                            {t('diagnose.button.analyzing')}
                        </>
                    ) : (
                        t('diagnose.button.analyze')
                    )}
                </button>

                {/* Loading State */}
                {isAnalyzing && (
                    <div className="mt-5 bg-card rounded-2xl p-5 border border-border animate-fade-in">
                        <div className="space-y-3">
                            {loadingSteps.map((step, i) => (
                                <div
                                    key={i}
                                    className={`flex items-center gap-3 transition-all duration-300 ${
                                        loadingStep > i
                                            ? 'text-primary'
                                            : loadingStep === i
                                            ? 'text-foreground'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all ${
                                        loadingStep > i
                                            ? 'bg-primary'
                                            : loadingStep === i
                                            ? 'bg-primary animate-pulse scale-125'
                                            : 'bg-border'
                                    }`} />
                                    <span className="text-sm font-medium">{step}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DiagnosePage;
