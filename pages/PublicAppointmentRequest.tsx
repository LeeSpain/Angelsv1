
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    Users, ChevronRight, MapPin, Activity, 
    Stethoscope, ShieldCheck, ChevronLeft, Heart, Home, Moon, Sun, 
    ClipboardList, Lock, Loader2, Check, Globe, Clock, Bed
} from 'lucide-react';
import { api } from '../services/api';
import { Region } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const PublicAppointmentRequest: React.FC = () => {
    const { t, language, setLanguage } = useLanguage();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [bookingFor, setBookingFor] = useState<'Self' | 'Family'>('Family');
    const [formData, setFormData] = useState({
        requesterName: '', requesterPhone: '', requesterEmail: '',
        patientFirstName: '', patientLastName: '', patientCity: '', patientRegion: 'Costa del Sol' as Region,
        careType: 'Home Care' as string, preferredStartDate: '', notes: ''
    });

    const nextStep = () => {
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFinalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 4) { nextStep(); return; }
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            await api.appointment.create({ ...formData, requesterType: bookingFor });
            await new Promise(r => setTimeout(r, 1500));
            setIsSubmitted(true);
        } catch (error) {
            alert("Submission Protocol Interrupted.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/30";
    const labelClasses = "block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 ml-1";

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6 font-sans">
                <div className="bg-card p-12 md:p-20 rounded-xl shadow-2xl text-center max-w-2xl w-full border animate-in zoom-in-95 relative overflow-hidden text-left">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                    <div className="w-20 h-20 bg-status-active/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                        <CheckCircle size={40} className="text-status-active" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-4 text-center">{t('public.appointment.success.title')}</h1>
                    <p className="text-muted-foreground mb-10 text-lg font-medium leading-relaxed text-center">{t('public.appointment.success.desc')}</p>
                    <Link to="/" className="inline-flex items-center justify-center bg-primary text-primary-foreground px-10 py-4 rounded-lg font-bold uppercase tracking-widest text-[10px] hover:opacity-90 shadow-xl transition-all w-full">
                        <ArrowLeft size={16} className="mr-3" /> {t('common.back')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 font-sans antialiased text-foreground">
            <nav className="fixed top-0 left-0 right-0 z-[500] bg-card/95 backdrop-blur-md border-b py-3 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-3 group shrink-0">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform"><HeartHandshake className="w-6 h-6 text-primary-foreground" /></div>
                        <span className="text-lg font-bold tracking-tight leading-none text-foreground uppercase">{t('app.name')}</span>
                    </Link>
                    <div className="flex items-center gap-6">
                        <div className="flex p-0.5 rounded-lg border bg-muted/50 border-input">
                            <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded text-[9px] font-black transition-all ${language === 'en' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>EN</button>
                            <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded text-[9px] font-black transition-all ${language === 'es' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>ES</button>
                        </div>
                        <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">Portal</Link>
                    </div>
                </div>
            </nav>

            <main className="pt-40 pb-24 px-6 max-w-4xl mx-auto text-left">
                <div className="max-w-md mx-auto mb-16 px-4">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 transition-all duration-700" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                        {[1, 2, 3, 4].map(n => (
                            <div key={n} className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border-2 transition-all ${step === n ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-110' : step > n ? 'bg-status-active text-white border-status-active' : 'bg-card border-border text-muted'}`}>{step > n ? <Check size={18} /> : n}</div>
                        ))}
                    </div>
                </div>

                <div className="bg-card rounded-xl shadow-2xl border border-border overflow-hidden">
                    <form onSubmit={handleFinalSubmit} className="p-10 md:p-16">
                        {step === 1 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-extrabold tracking-tight mb-2 uppercase">{t('public.appointment.step1.title')}</h2>
                                    <p className="text-sm font-medium text-muted-foreground">{t('public.appointment.step1.desc')}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <button type="button" onClick={() => setBookingFor('Family')} className={`p-8 rounded-2xl border-2 transition-all text-center group ${bookingFor === 'Family' ? 'border-primary bg-primary/5 ring-4 ring-primary/5' : 'border-border hover:border-primary/20'}`}>
                                        <Users className={`mx-auto mb-3 transition-colors ${bookingFor === 'Family' ? 'text-primary' : 'text-muted-foreground'}`} size={32} />
                                        <div className={`font-black text-[10px] uppercase tracking-[0.2em] ${bookingFor === 'Family' ? 'text-primary' : 'text-muted-foreground'}`}>{language === 'es' ? 'Familiar / Pariente' : 'Family / Relative'}</div>
                                    </button>
                                    <button type="button" onClick={() => setBookingFor('Self')} className={`p-8 rounded-2xl border-2 transition-all text-center group ${bookingFor === 'Self' ? 'border-primary bg-primary/5 ring-4 ring-primary/5' : 'border-border hover:border-primary/20'}`}>
                                        <User className={`mx-auto mb-3 transition-colors ${bookingFor === 'Self' ? 'text-primary' : 'text-muted-foreground'}`} size={32} />
                                        <div className={`font-black text-[10px] uppercase tracking-[0.2em] ${bookingFor === 'Self' ? 'text-primary' : 'text-muted-foreground'}`}>{language === 'es' ? 'Para Mí' : 'For Myself'}</div>
                                    </button>
                                </div>
                                <div className="space-y-6">
                                    <div><label className={labelClasses}>{t('landing.contact.form.name')}</label><input type="text" required className={inputClasses} value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} placeholder="e.g. John Evans" /></div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div><label className={labelClasses}>{t('landing.contact.form.phone')}</label><input type="tel" required className={inputClasses} value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} placeholder="+34 ..." /></div>
                                        <div><label className={labelClasses}>{t('landing.contact.form.email')}</label><input type="email" required className={inputClasses} value={formData.requesterEmail} onChange={e => setFormData({...formData, requesterEmail: e.target.value})} placeholder="john@example.com" /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-extrabold tracking-tight mb-2 uppercase">{t('public.appointment.step2.title')}</h2>
                                    <p className="text-sm font-medium text-muted-foreground">{t('public.appointment.step2.desc')}</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelClasses}>{t('clients.form.first_name')}</label><input type="text" required className={inputClasses} value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} /></div>
                                    <div><label className={labelClasses}>{t('clients.form.last_name')}</label><input type="text" required className={inputClasses} value={formData.patientLastName} onChange={e => setFormData({...formData, patientLastName: e.target.value})} /></div>
                                    <div><label className={labelClasses}>{t('clients.form.city')}</label><input type="text" required className={inputClasses} value={formData.patientCity} onChange={e => setFormData({...formData, patientCity: e.target.value})} placeholder="e.g. Marbella" /></div>
                                    <div>
                                        <label className={labelClasses}>{t('common.region')}</label>
                                        <select className={inputClasses} value={formData.patientRegion} onChange={e => setFormData({...formData, patientRegion: e.target.value as any})}>
                                            <option value="Costa del Sol">Costa del Sol</option>
                                            <option value="Costa Blanca">Costa Blanca</option>
                                            <option value="Costa Almeria">Costa Almería</option>
                                            <option value="Costa Calida">Costa Cálida</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-extrabold tracking-tight mb-2 uppercase">{t('public.appointment.step3.title')}</h2>
                                    <p className="text-sm font-medium text-muted-foreground">{t('public.appointment.step3.desc')}</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { id: 'Home Care', icon: Home, color: 'text-rose-500', desc: language === 'es' ? 'Rutina diaria y compañía' : 'Daily routine & companionship' },
                                        { id: 'Nursing', icon: Stethoscope, color: 'text-emerald-500', desc: language === 'es' ? 'Procedimientos clínicos registrados' : 'Registered clinical procedures' },
                                        { id: 'Night Care', icon: Moon, color: 'text-amber-500', desc: language === 'es' ? 'Seguridad durante la noche' : 'Safety through the night' },
                                        { id: 'Live-in', icon: Bed, color: 'text-blue-500', desc: language === 'es' ? 'Soporte 24 horas continuo' : '24-hour round-the-clock support' }
                                    ].map(item => (
                                        <button 
                                            key={item.id} 
                                            type="button" 
                                            onClick={() => setFormData({...formData, careType: item.id})}
                                            className={`p-6 rounded-2xl border-2 text-left transition-all flex items-center gap-5 ${formData.careType === item.id ? 'border-primary bg-primary/5 ring-4 ring-primary/5' : 'border-border hover:bg-muted/50'}`}
                                        >
                                            <div className={`w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center ${item.color}`}><item.icon size={24} /></div>
                                            <div className="flex-1">
                                                <div className={`font-black text-xs uppercase tracking-widest ${formData.careType === item.id ? 'text-primary' : 'text-slate-700'}`}>{item.id}</div>
                                                <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">{item.desc}</p>
                                            </div>
                                            {formData.careType === item.id && <CheckCircle size={18} className="text-primary" />}
                                        </button>
                                    ))}
                                </div>
                                <div className="pt-6 border-t border-border text-left">
                                    <label className={labelClasses}>{language === 'es' ? 'Fecha de Inicio Prevista' : 'Anticipated Start Date'}</label>
                                    <input type="date" required className={inputClasses} value={formData.preferredStartDate} onChange={e => setFormData({...formData, preferredStartDate: e.target.value})} />
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-extrabold tracking-tight mb-2 uppercase">{t('public.appointment.step4.title')}</h2>
                                    <p className="text-sm font-medium text-muted-foreground">{t('public.appointment.step4.desc')}</p>
                                </div>
                                <div className="text-left">
                                    <label className={labelClasses}>{t('clients.form.primary_condition')}</label>
                                    <textarea 
                                        className={`${inputClasses} h-48 pt-4 resize-none`} 
                                        value={formData.notes} 
                                        onChange={e => setFormData({...formData, notes: e.target.value})} 
                                        placeholder={language === 'es' ? "Especifique condiciones médicas, estado de movilidad o necesidades post-operatorias. Esto nos ayuda a asignar el profesional correcto." : "Please specify medical conditions, mobility status, or post-operative needs. This help us assign the correct clinical professional."} 
                                    />
                                </div>
                                <div className="bg-muted/30 p-6 rounded-xl border flex gap-4 text-left">
                                    <Lock className="text-muted-foreground shrink-0" size={24} />
                                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest leading-loose">{language === 'es' ? 'Todos los datos clínicos están cifrados y se manejan bajo la normativa LOPDGDD (RGPD español). Solo la enfermera responsable de su región accederá a este contexto.' : 'All clinical data is encrypted and handled under LOPDGDD (Spanish GDPR) regulations. Only the Lead Nurse for your region will access this context.'}</p>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between pt-12 border-t mt-12">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="px-8 py-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground flex items-center transition-colors"><ChevronLeft size={16} className="mr-2"/> {t('common.back')}</button>
                            ) : <div></div>}
                            
                            {step < 4 ? (
                                <button type="button" onClick={nextStep} className="bg-primary text-primary-foreground font-bold py-5 px-12 rounded-lg text-[10px] uppercase tracking-widest flex items-center hover:opacity-90 transition-all shadow-lg ml-auto group">{t('common.continue')} <ChevronRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform"/></button>
                            ) : (
                                <button type="submit" disabled={isSubmitting} className="bg-primary text-primary-foreground font-bold py-5 px-12 rounded-lg text-[10px] uppercase tracking-widest flex items-center hover:opacity-90 transition-all shadow-xl disabled:opacity-50 ml-auto group">
                                    {isSubmitting ? <Loader2 className="animate-spin mr-3" size={16}/> : <CheckCircle className="mr-3" size={16}/>} {language === 'es' ? 'Sincronizar Consulta Segura' : 'Synchronize Secure Inquiry'}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </main>
            <footer className="text-center pb-12 text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.4em]">{t('app.name')} Infrastructure • Registered health provider</footer>
        </div>
    );
};
export default PublicAppointmentRequest;
