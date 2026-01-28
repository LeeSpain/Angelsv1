
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    ChevronRight, MapPin, Calendar, Briefcase, 
    Stethoscope, ShieldCheck, ChevronLeft, Loader2,
    FileText, Upload, GraduationCap, Globe, Lock, Check,
    Car, Award, Clock
} from 'lucide-react';
import { api } from '../services/api';

const PublicJobApplication: React.FC = () => {
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        region: 'Costa del Sol', role: 'Care Assistant', experience: '1-3 years',
        hasNie: 'Yes', hasCar: 'Yes', qualifications: '', availability: 'Full-time', notes: ''
    });

    const nextStep = () => {
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 4) { nextStep(); return; }
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            await api.recruitment.apply(formData);
            await new Promise(r => setTimeout(r, 1500));
            setIsSubmitted(true);
        } catch (error) { alert("Submission error."); }
        finally { setIsSubmitting(false); }
    };

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/40";
    const labelClasses = "block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 ml-1";

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-6 font-sans antialiased">
                <div className="bg-card p-12 md:p-20 rounded-xl shadow-2xl text-center max-w-2xl w-full border animate-in zoom-in-95 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                    <div className="w-20 h-20 bg-status-active/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                        <CheckCircle size={40} className="text-status-active" />
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-6">Application Received.</h1>
                    <p className="text-muted-foreground mb-10 leading-relaxed font-bold text-lg">Your profile has been added to the recruitment pipeline. Our HR team will perform a credential review within 48 operational hours.</p>
                    <Link to="/" className="inline-flex items-center justify-center bg-primary text-primary-foreground px-10 py-4 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:opacity-90 shadow-xl group transition-all">
                        <ArrowLeft size={16} className="mr-3 group-hover:-translate-x-1 transition-transform" /> Return to Site
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 font-sans antialiased text-foreground">
            <header className="fixed top-0 w-full z-50 bg-card/90 backdrop-blur-md border-b py-4 px-6">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg"><HeartHandshake size={24} className="text-primary-foreground" /></div>
                        <span className="font-bold text-lg tracking-tight uppercase">Angels Recruitment</span>
                    </Link>
                    <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors"><ArrowLeft size={14} /> Main Portal</Link>
                </div>
            </header>

            <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-muted border rounded-full text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2"><Briefcase size={12} /> Clinical Intake Stream</div>
                    <h1 className="text-5xl font-extrabold tracking-tighter text-foreground">Join the Team.</h1>
                    <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed font-semibold">Initialize your professional clinical record for Spanish operations.</p>
                </div>

                <div className="max-w-md mx-auto mb-16 px-4">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                        {[1, 2, 3, 4].map(s => (
                            <div key={s} className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all border-2 ${step >= s ? 'bg-primary text-primary-foreground border-primary shadow-lg' : 'bg-card border-border text-muted'}`}>{step > s ? <Check size={18} /> : s}</div>
                        ))}
                    </div>
                </div>

                <div className="bg-card rounded-xl shadow-2xl border border-border overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-8 md:p-16">
                        {step === 1 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-border pb-4"><h2 className="text-2xl font-bold tracking-tight">Identity Registry</h2><p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Phase 01: Contact Information</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelClasses}>Given Name</label><input type="text" required className={inputClasses} value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} /></div>
                                    <div><label className={labelClasses}>Family Name</label><input type="text" required className={inputClasses} value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} /></div>
                                    <div className="md:col-span-2"><label className={labelClasses}>Professional Communication Channel (Email)</label><input type="email" required className={inputClasses} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                                    <div className="md:col-span-2"><label className={labelClasses}>Mobile Terminal</label><input type="tel" required className={inputClasses} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-border pb-4"><h2 className="text-2xl font-bold tracking-tight">Role & Region</h2><p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Phase 02: Deployment Preferences</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className={labelClasses}>Desired Clinical Role</label>
                                        <select className={inputClasses} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                                            <option value="Care Assistant">Care Assistant</option>
                                            <option value="Registered Nurse">Registered Nurse</option>
                                            <option value="Senior Carer">Senior Carer</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Operations Region</label>
                                        <select className={inputClasses} value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})}>
                                            <option value="Costa del Sol">Costa del Sol</option>
                                            <option value="Costa Blanca">Costa Blanca</option>
                                            <option value="Costa Almeria">Costa Almería</option>
                                            <option value="Costa Calida">Costa Cálida</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClasses}>Availability Schedule</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['Full-time', 'Part-time', 'Nights Only', 'Weekends Only'].map(opt => (
                                                <button key={opt} type="button" onClick={() => setFormData({...formData, availability: opt})} className={`p-4 rounded-xl border-2 text-[10px] font-bold uppercase tracking-widest transition-all ${formData.availability === opt ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/20'}`}>{opt}</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-border pb-4"><h2 className="text-2xl font-bold tracking-tight">Eligibility & Logistics</h2><p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Phase 03: Compliance Baseline</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <label className={labelClasses}>Do you have a valid TIE/NIE (Right to work)?</label>
                                        <div className="flex gap-4">
                                            {['Yes', 'No'].map(v => (
                                                <button key={v} type="button" onClick={() => setFormData({...formData, hasNie: v})} className={`flex-1 py-3 rounded-lg border-2 font-bold text-xs uppercase tracking-widest transition-all ${formData.hasNie === v ? 'border-primary bg-primary/5 text-primary' : 'border-border'}`}>{v}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className={labelClasses}>Do you have your own transport?</label>
                                        <div className="flex gap-4">
                                            {['Yes', 'No'].map(v => (
                                                <button key={v} type="button" onClick={() => setFormData({...formData, hasCar: v})} className={`flex-1 py-3 rounded-lg border-2 font-bold text-xs uppercase tracking-widest transition-all ${formData.hasCar === v ? 'border-primary bg-primary/5 text-primary' : 'border-border'}`}>{v}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClasses}>Clinical Experience Level</label>
                                        <select className={inputClasses} value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})}>
                                            <option value="< 1 year">Less than 1 year</option>
                                            <option value="1-3 years">1 to 3 years</option>
                                            <option value="3-5 years">3 to 5 years</option>
                                            <option value="5+ years">5+ years</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-border pb-4"><h2 className="text-2xl font-bold tracking-tight">Final Authorization</h2><p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Phase 04: Submission & Notes</p></div>
                                <div className="space-y-6">
                                    <div>
                                        <label className={labelClasses}>Qualifications & Credentials</label>
                                        <textarea className={`${inputClasses} h-32 pt-4 resize-none`} value={formData.qualifications} onChange={e => setFormData({...formData, qualifications: e.target.value})} placeholder="List relevant degrees, certifications (BLS, NVQ, etc.) or clinical specialisms..." />
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Additional Information</label>
                                        <textarea className={`${inputClasses} h-32 pt-4 resize-none`} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Any other details for our HR team..." />
                                    </div>
                                    <div className="p-6 bg-muted/30 border-2 border-dashed border-border rounded-xl text-center">
                                        <Upload className="mx-auto text-muted-foreground mb-3" />
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">CV Upload Protocol will be triggered via email after vetting.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between pt-12 mt-12 border-t border-border">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="px-8 py-4 font-black text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors flex items-center"><ChevronLeft size={16} className="mr-2" /> Previous</button>
                            ) : <div></div>}

                            {step < 4 ? (
                                <button type="button" onClick={nextStep} className="bg-primary text-primary-foreground py-5 px-10 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:opacity-90 transition-all flex items-center shadow-lg ml-auto">Next Phase <ChevronRight size={16} className="ml-2" /></button>
                            ) : (
                                <button type="submit" onClick={handleSubmit} disabled={isSubmitting} className="bg-status-active text-white px-12 py-4 rounded-lg font-bold text-[10px] uppercase tracking-widest hover:opacity-90 transition-all flex items-center shadow-xl disabled:opacity-50 ml-auto">
                                    {isSubmitting ? <Loader2 size={16} className="mr-3 animate-spin" /> : <CheckCircle size={16} className="mr-3" />} Synchronize Application
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default PublicJobApplication;
