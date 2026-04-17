import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { Leaf, Upload, Cpu, FileText, ArrowRight, Zap, Globe, Shield, Clock } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const steps = [
        { icon: Upload, title: t('landing.how.step1.title'), desc: t('landing.how.step1.desc'), num: '01' },
        { icon: Cpu, title: t('landing.how.step2.title'), desc: t('landing.how.step2.desc'), num: '02' },
        { icon: FileText, title: t('landing.how.step3.title'), desc: t('landing.how.step3.desc'), num: '03' },
    ];

    const features = [
        { icon: Zap, title: t('landing.features.feat1.title'), desc: t('landing.features.feat1.desc') },
        { icon: Globe, title: t('landing.features.feat2.title'), desc: t('landing.features.feat2.desc') },
        { icon: Shield, title: t('landing.features.feat3.title'), desc: t('landing.features.feat3.desc') },
        { icon: Clock, title: t('landing.features.feat4.title'), desc: t('landing.features.feat4.desc') },
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: "url('https://static.prod-images.emergentagent.com/jobs/b703d9d9-7f77-42fe-bf3a-d0f997e2a8ce/images/6af0fa82cc90fbf13ddb6e0fddc74bef5ba59bc2eee65b4cd0441bab14c713ec.png')"
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-background" />

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16">
                    <div className="animate-fade-in-up">
                        <span className="inline-flex items-center gap-2 bg-green-500/20 backdrop-blur-sm text-green-300 border border-green-500/30 px-4 py-2 rounded-full text-sm font-medium mb-8">
                            <Leaf className="w-4 h-4" />
                            {t('landing.hero.badge')}
                        </span>

                        <h1 className="font-outfit text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                            {t('landing.hero.title')}
                        </h1>
                        <p className="text-lg sm:text-xl text-gray-200 max-w-2xl mx-auto mb-10 leading-relaxed">
                            {t('landing.hero.subtitle')}
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <button
                                data-testid="hero-cta-button"
                                onClick={() => navigate('/diagnose')}
                                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-4 rounded-2xl text-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl shadow-green-900/30 min-h-[56px]"
                            >
                                {t('landing.hero.cta')}
                                <ArrowRight className="w-5 h-5" />
                            </button>
                            <button
                                data-testid="hero-history-button"
                                onClick={() => navigate('/history')}
                                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border border-white/20 font-semibold px-8 py-4 rounded-2xl text-lg transition-all duration-200 min-h-[56px]"
                            >
                                {t('landing.hero.historyBtn')}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
                    <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center pt-2">
                        <div className="w-1.5 h-3 bg-white/60 rounded-full animate-scroll-dot" />
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-16 md:py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12 animate-fade-in-up">
                        <span className="text-xs font-bold uppercase tracking-widest text-primary mb-3 block">
                            {t('landing.how.badge')}
                        </span>
                        <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
                            {t('landing.how.title')}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {steps.map((step, i) => (
                            <div
                                key={i}
                                data-testid={`how-step-${i + 1}`}
                                className={`relative bg-card rounded-3xl p-8 border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300 animate-fade-in-up stagger-${i + 1}`}
                            >
                                <div className="text-5xl font-outfit font-bold text-primary/10 mb-4 select-none">{step.num}</div>
                                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                                    <step.icon className="w-7 h-7 text-primary" />
                                </div>
                                <h3 className="font-outfit font-semibold text-xl text-foreground mb-2">{step.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>

                                {/* Connector line (desktop) */}
                                {i < steps.length - 1 && (
                                    <div className="hidden md:block absolute top-12 -right-4 w-8 h-0.5 bg-border" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Disease Example Visual */}
            <section className="py-8 bg-secondary/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="animate-fade-in-up">
                            <img
                                src="https://images.unsplash.com/photo-1692481060581-98c224124f12?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxwbGFudCUyMGRpc2Vhc2V8ZW58MHx8fHwxNzc2NDE5MzQ3fDA&ixlib=rb-4.1.0&q=85"
                                alt="Plant disease example"
                                className="rounded-3xl object-cover w-full h-64 md:h-80 shadow-xl"
                            />
                        </div>
                        <div className="animate-fade-in-up stagger-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-primary mb-3 block">
                                AI-Powered Detection
                            </span>
                            <h2 className="font-outfit text-2xl sm:text-3xl font-bold text-foreground mb-4">
                                Early Detection Saves Crops
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-6">
                                Our AI can identify over 50 common plant diseases from a single leaf photo. Get accurate diagnosis with chemical and organic treatment options tailored for your crop.
                            </p>
                            <button
                                data-testid="section-cta-button"
                                onClick={() => navigate('/diagnose')}
                                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:scale-105"
                            >
                                Try It Now <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-16 md:py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12 animate-fade-in-up">
                        <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
                            {t('landing.features.title')}
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feat, i) => (
                            <div
                                key={i}
                                data-testid={`feature-card-${i + 1}`}
                                className={`bg-card rounded-2xl p-6 border border-border hover:-translate-y-1 hover:shadow-md transition-all duration-300 animate-fade-in-up stagger-${i + 1}`}
                            >
                                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                                    <feat.icon className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="font-outfit font-semibold text-foreground mb-2">{feat.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="py-16 md:py-20 bg-background">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div
                        className="rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden"
                        style={{
                            background: 'linear-gradient(135deg, hsl(146, 72%, 25%) 0%, hsl(142, 71%, 35%) 100%)'
                        }}
                    >
                        <div className="absolute inset-0 opacity-10"
                            style={{
                                backgroundImage: "url('https://images.pexels.com/photos/5555320/pexels-photo-5555320.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940')",
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        />
                        <div className="relative z-10">
                            <Leaf className="w-12 h-12 text-white/70 mx-auto mb-4" />
                            <h2 className="font-outfit text-2xl sm:text-3xl font-bold text-white mb-4">
                                {t('landing.cta.title')}
                            </h2>
                            <p className="text-green-100 mb-8 text-lg max-w-lg mx-auto">
                                {t('landing.cta.subtitle')}
                            </p>
                            <button
                                data-testid="cta-diagnose-button"
                                onClick={() => navigate('/diagnose')}
                                className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-2xl text-lg hover:bg-green-50 transition-all duration-200 hover:scale-105 active:scale-95 min-h-[56px]"
                            >
                                {t('landing.cta.button')}
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-card border-t border-border py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                                <Leaf className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-outfit font-bold text-foreground">AgriAid</span>
                        </div>
                        <p className="text-muted-foreground text-sm">{t('footer.copyright')}</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
