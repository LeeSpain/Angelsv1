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
    const [assignedNurse, setAssignedNurse] = useState<{name: string, region: string} | null>(null);
    
    const [bookingFor, setBookingFor] = useState<'Self' | 'Family'>('Family');
    const [formData, setFormData] = useState({
        requesterName: '', requesterPhone: '', requesterEmail: '',
        patientFirstName: '', patientLastName: '', patientDob: '', patientGender: 'Female',
        address: '', city: '', region: 'Costa del Sol' as Region, postalCode: '',
        careType: 'Hourly' as any, preferredStartDate: '', specificNeeds: [] as string[], notes: ''
    });

    const nextStep = (e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = (e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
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
            setAssignedNurse({ name: "Debra Smith", region: formData.region });
            await new Promise(r => setTimeout(r, 1500));
            setIsSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            alert("Clinical intake server unavailable. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-white p-12 rounded-[4rem] shadow-3xl text-center max-w-2xl w-full border border-rose-100 animate-in zoom-in-95 duration-700 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-rose-600"></div>
                    <div className="w-20 h-20 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-md">
                        <HeartHandshake size={48} className="text-rose-600" />
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-slate-900 mb-4">Request Registered.</h1>
                    <p className="text-slate-600 mb-10 text-lg">Your clinical inquiry has been assigned to our <strong>{formData.region}</strong> division lead nurse.</p>
                    <Link to="/" className="inline-flex items-center justify-center bg-slate-950 text-white px-10 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-rose-600 shadow-xl transition-all">
                        <ArrowLeft size={16} className="mr-2" /> Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    const inputClasses = "w-full p-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-rose-500 outline-none transition-all text-sm font-medium";

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* MATCHED HOMEPAGE HEADER */}
            <nav className="fixed top-0 left-0 right-0 z-[500] bg-white/95 backdrop-blur-md border-b border-slate-100 py-3 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link to="/" className="flex items-center gap-3 group shrink-0">
                            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                <HeartHandshake className="w-7 h-7 text-white" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="text-xl font-bold tracking-tight leading-none text-slate-900">
                                    Angels
                                </span>
                                <span className="text-xl font-light leading-none text-red-600">
                                    Nursing
                                </span>
                            </div>
                        </Link>

                        <div className="hidden md:flex items-center gap-8">
                            <Link to="/" className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 hover:text-red-500 transition-colors">Main Portal</Link>
                            
                            {/* Unified Language Switcher */}
                            <div className="flex p-0.5 rounded-lg border bg-slate-50 border-slate-200">
                                <button 
                                    onClick={() => setLanguage('en')}
                                    className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    EN
                                </button>
                                <button 
                                    onClick={() => setLanguage('es')}
                                    className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'es' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    ES
                                </button>
                            </div>

                            <Link to="/auth" className="px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-slate-100 text-slate-800 hover:bg-slate-200 transition-all">{t('landing.nav.login')}</Link>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="pt-40 pb-24 px-6 max-w-4xl mx-auto">
                <div className="max-w-md mx-auto mb-16 px-4">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 rounded-full"></div>
                        <div className="absolute top-1/2 left-0 h-1 bg-rose-600 -translate-y-1/2 rounded-full transition-all duration-700" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
                        {[1, 2, 3].map(n => (
                            <div key={n} className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm border-2 transition-all ${step === n ? 'bg-rose-600 text-white border-rose-600 shadow-xl' : step > n ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white border-slate-200 text-slate-400'}`}>
                                {step > n ? <Check size={20} /> : n}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[3rem] shadow-3xl border border-slate-200 overflow-hidden">
                    <div className="p-8 md:p-16">
                        <form onSubmit={(e) => e.preventDefault()}>
                            {step === 1 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center"><h2 className="text-3xl font-bold text-slate-900 mb-2">Requester Info</h2><p className="text-sm text-slate-500">Who is starting this inquiry?</p></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button type="button" onClick={() => setBookingFor('Family')} className={`p-6 rounded-3xl border-2 transition-all ${bookingFor === 'Family' ? 'border-rose-600 bg-rose-50' : 'border-slate-100 hover:bg-slate-50'}`}><Users className="mx-auto mb-2 text-slate-400" /><div className="font-bold text-sm">Family Member</div></button>
                                        <button type="button" onClick={() => setBookingFor('Self')} className={`p-6 rounded-3xl border-2 transition-all ${bookingFor === 'Self' ? 'border-rose-600 bg-rose-50' : 'border-slate-100 hover:bg-slate-50'}`}><User className="mx-auto mb-2 text-slate-400" /><div className="font-bold text-sm">Myself</div></button>
                                    </div>
                                    <input type="text" placeholder="Your Full Name" className={inputClasses} value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} />
                                    <input type="tel" placeholder="Phone Number" className={inputClasses} value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} />
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center"><h2 className="text-3xl font-bold text-slate-900 mb-2">Location</h2><p className="text-sm text-slate-500">Where is care needed?</p></div>
                                    <input type="text" placeholder="Patient First Name" className={inputClasses} value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} />
                                    <input type="text" placeholder="Address" className={inputClasses} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                                    <select className={inputClasses} value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as any})}>
                                        <option value="Costa del Sol">Costa del Sol</option>
                                        <option value="Costa Blanca">Costa Blanca</option>
                                        <option value="Costa Almeria">Costa Almeria</option>
                                        <option value="Costa Calida">Costa Calida</option>
                                    </select>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                    <div className="text-center"><h2 className="text-3xl font-bold text-slate-900 mb-2">Clinical Context</h2><p className="text-sm text-slate-500">Medical details for the Lead Nurse.</p></div>
                                    <textarea placeholder="Medical History / Notes..." className={`${inputClasses} h-32 pt-4`} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
                                </div>
                            )}

                            <div className="flex justify-between pt-12 border-t mt-12">
                                {step > 1 ? <button type="button" onClick={prevStep} className="px-6 py-4 font-bold text-slate-400 hover:text-slate-900 flex items-center"><ChevronLeft className="mr-2"/> Back</button> : <div/>}
                                {step < 3 ? (
                                    <button type="button" onClick={nextStep} className="bg-slate-950 text-white font-bold py-4 px-12 rounded-2xl flex items-center hover:bg-rose-600 transition-all shadow-lg">Continue <ChevronRight className="ml-2"/></button>
                                ) : (
                                    <button type="button" onClick={handleFinalSubmit} disabled={isSubmitting} className="bg-rose-600 text-white font-bold py-4 px-12 rounded-2xl flex items-center hover:bg-slate-950 transition-all shadow-xl disabled:opacity-50">
                                        {isSubmitting ? <Loader2 className="animate-spin mr-2"/> : <CheckCircle className="mr-2"/>} Confirm Request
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