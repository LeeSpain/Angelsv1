
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    Users, ChevronRight, MapPin, Activity, 
    Stethoscope, ShieldCheck, ChevronLeft, Heart, Home, Moon, Sun, 
    ClipboardList, Lock, Loader2, Check, Globe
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
        patientFirstName: '', patientLastName: '', patientDob: '', patientGender: 'Female',
        address: '', city: '', region: 'Costa del Sol' as Region, postalCode: '',
        careType: 'Hourly' as any, preferredStartDate: '', specificNeeds: [] as string[], notes: ''
    });

    const nextStep = (e?: React.MouseEvent) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = (e?: React.MouseEvent) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        setStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFinalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (step !== 3 || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await api.appointment.create({ ...formData, requesterType: bookingFor });
            await new Promise(r => setTimeout(r, 1200));
            setIsSubmitted(true);
        } catch (error) {
            alert("Protocol Failure: Service unavailable.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6 font-sans">
                <div className="bg-card p-12 rounded-xl shadow-2xl text-center max-w-2xl w-full border animate-in zoom-in-95 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                        <HeartHandshake size={40} className="text-primary" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-4">Request Transmitted.</h1>
                    <p className="text-muted-foreground mb-10 text-lg font-medium leading-relaxed">Your inquiry has been assigned to our regional lead nurse. You will be contacted within 24 operational hours.</p>
                    <Link to="/" className="inline-flex items-center justify-center bg-primary text-primary-foreground px-10 py-4 rounded-lg font-bold uppercase tracking-widest text-[10px] hover:opacity-90 shadow-xl transition-all">
                        <ArrowLeft size={16} className="mr-3" /> Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/40";
    const labelClasses = "block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 ml-1";

    return (
        <div className="min-h-screen bg-muted/30 font-sans antialiased">
            <nav className="fixed top-0 left-0 right-0 z-[500] bg-card/95 backdrop-blur-md border-b py-3 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-3 group shrink-0">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform"><HeartHandshake className="w-6 h-6 text-primary-foreground" /></div>
                        <span className="text-lg font-bold tracking-tight leading-none text-foreground uppercase">Angels Nursing</span>
                    </Link>
                    <div className="flex items-center gap-6">
                        <div className="flex p-0.5 rounded-lg border bg-muted/50 border-input">
                            <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded text-[9px] font-black transition-all ${language === 'en' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>EN</button>
                            <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded text-[9px] font-black transition-all ${language === 'es' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>ES</button>
                        </div>
                        <Link to="/auth" className="px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">Login</Link>
                    </div>
                </div>
            </nav>

            <main className="pt-40 pb-24 px-6 max-w-4xl mx-auto">
                <div className="max-w-md mx-auto mb-16">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 transition-all duration-700" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
                        {[1, 2, 3].map(n => (
                            <div key={n} className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border-2 transition-all ${step === n ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-110' : step > n ? 'bg-status-active text-white border-status-active' : 'bg-card border-border text-muted'}`}>{step > n ? <Check size={18} /> : n}</div>
                        ))}
                    </div>
                </div>

                <div className="bg-card rounded-xl shadow-2xl border border-border overflow-hidden">
                    <div className="p-10 md:p-16">
                        <form onSubmit={(e) => e.preventDefault()}>
                            {step === 1 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center mb-10"><h2 className="text-3xl font-extrabold tracking-tight mb-2">Patient Intake</h2><p className="text-sm font-medium text-muted-foreground">Clinical inquiry initialization.</p></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button type="button" onClick={() => setBookingFor('Family')} className={`p-6 rounded-xl border-2 transition-all text-center ${bookingFor === 'Family' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'}`}><Users className="mx-auto mb-3 text-muted" size={24} /><div className="font-bold text-xs uppercase tracking-widest">Family Member</div></button>
                                        <button type="button" onClick={() => setBookingFor('Self')} className={`p-6 rounded-xl border-2 transition-all text-center ${bookingFor === 'Self' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/30'}`}><User className="mx-auto mb-3 text-muted" size={24} /><div className="font-bold text-xs uppercase tracking-widest">For Myself</div></button>
                                    </div>
                                    <div className="space-y-6">
                                        <div><label className={labelClasses}>Full Identification Name</label><input type="text" className={inputClasses} value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} /></div>
                                        <div><label className={labelClasses}>Mobile Contact Terminal</label><input type="tel" className={inputClasses} value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} /></div>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center mb-10"><h2 className="text-3xl font-extrabold tracking-tight mb-2">Clinical Context</h2><p className="text-sm font-medium text-muted-foreground">High-level medical overview.</p></div>
                                    <div><label className={labelClasses}>Primary Condition / Diagnosis Notes</label><textarea className={`${inputClasses} h-40 pt-4 resize-none`} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Specify nursing requirements, post-op needs, or chronic condition management..." /></div>
                                </div>
                            )}
                            
                            {/* Simple mapping for Step 2 */}
                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center mb-10"><h2 className="text-3xl font-extrabold tracking-tight mb-2">Regional Logistics</h2><p className="text-sm font-medium text-muted-foreground">Location data for deployment.</p></div>
                                    <div className="space-y-6">
                                        <div><label className={labelClasses}>Patient Name</label><input type="text" className={inputClasses} value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} /></div>
                                        <div><label className={labelClasses}>Residential Address</label><input type="text" className={inputClasses} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} /></div>
                                        <div><label className={labelClasses}>Operations Region</label>
                                            <select className={inputClasses} value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as any})}>
                                                <option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option><option value="Costa Calida">Costa Calida</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between pt-12 border-t mt-12">
                                {step > 1 ? <button type="button" onClick={prevStep} className="px-6 py-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground flex items-center transition-colors"><ChevronLeft size={16} className="mr-2"/> Previous</button> : <div/>}
                                {step < 3 ? (
                                    <button type="button" onClick={nextStep} className="bg-primary text-primary-foreground font-bold py-4 px-12 rounded-lg text-[10px] uppercase tracking-widest flex items-center hover:opacity-90 transition-all shadow-lg ml-auto">Continue <ChevronRight size={16} className="ml-2"/></button>
                                ) : (
                                    <button type="button" onClick={handleFinalSubmit} disabled={isSubmitting} className="bg-primary text-primary-foreground font-bold py-4 px-12 rounded-lg text-[10px] uppercase tracking-widest flex items-center hover:opacity-90 transition-all shadow-xl disabled:opacity-50 ml-auto">
                                        {isSubmitting ? <Loader2 className="animate-spin mr-3" size={16}/> : <CheckCircle className="mr-3" size={16}/>} Synchronize Request
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
};
export default PublicAppointmentRequest;
