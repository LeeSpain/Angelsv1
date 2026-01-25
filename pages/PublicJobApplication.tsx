
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    ChevronRight, MapPin, Calendar, Briefcase, 
    Stethoscope, ShieldCheck, ChevronLeft, Loader2,
    FileText, Upload, GraduationCap, Globe, Lock, Check
} from 'lucide-react';
import { api } from '../services/api';

const PublicJobApplication: React.FC = () => {
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        region: 'Costa del Sol',
        role: 'Care Assistant',
        experience: '1-3 years',
        hasNie: 'Yes',
        hasCar: 'Yes',
        qualifications: '',
        availability: 'Full-time',
        notes: ''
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
        
        // Prevent premature submission
        if (step < 4) {
            nextStep();
            return;
        }

        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            // CALL REAL API
            await api.recruitment.apply(formData);
            setIsSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            alert("Connection error. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses = "w-full p-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400";
    const labelClasses = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1";

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
                <div className="bg-white p-12 md:p-20 rounded-[4rem] shadow-3xl text-center max-w-2xl w-full border border-rose-100 animate-in zoom-in-95 duration-500 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-rose-500"></div>
                    <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
                        <CheckCircle size={40} className="text-emerald-500" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6 tracking-tight">Application Received.</h1>
                    <p className="text-slate-600 mb-10 leading-relaxed font-medium text-lg">
                        Thank you for your interest in joining Angels Nursing. Our recruitment team will review your qualifications and contact you within 48 hours for a screening interview.
                    </p>
                    <Link to="/" className="inline-flex items-center justify-center bg-slate-950 text-white px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl group">
                        <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-950">
            <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 py-4 px-6">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <HeartHandshake size={24} className="text-white" />
                        </div>
                        <span className="font-serif font-bold text-lg text-slate-900">Angels <span className="text-rose-600">Recruitment</span></span>
                    </Link>
                    <Link to="/" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 flex items-center gap-2">
                        <ArrowLeft size={14} /> Back to Site
                    </Link>
                </div>
            </header>

            <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 border border-rose-100 rounded-full text-[10px] font-bold text-rose-700 uppercase tracking-widest mb-2">
                        <Briefcase size={12} /> Elite Staff Intake
                    </div>
                    <h1 className="text-5xl font-serif font-bold text-slate-950 tracking-tight">Join Our <span className="italic text-slate-400 font-normal">Team.</span></h1>
                    <p className="text-slate-500 max-w-xl mx-auto leading-relaxed font-medium">Complete our clinical application form. Your data is securely processed for recruitment purposes.</p>
                </div>

                {/* Progress */}
                <div className="max-w-md mx-auto mb-12">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 rounded-full"></div>
                        <div className="absolute top-1/2 left-0 h-1 bg-rose-600 -translate-y-1/2 rounded-full transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                        {[1, 2, 3, 4].map(s => (
                            <div key={s} className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all border-2 ${step >= s ? 'bg-rose-600 text-white border-rose-600 shadow-lg' : 'bg-white border-slate-200 text-slate-400'}`}>
                                {step > s ? <Check size={18} /> : s}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[3rem] shadow-3xl border border-slate-200 overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-8 md:p-16">
                        {step === 1 && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-4"><h2 className="text-2xl font-bold text-slate-900">Personal Basics</h2><p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Contact Identity</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelClasses}>First Name</label><input type="text" required className={inputClasses} value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} /></div>
                                    <div><label className={labelClasses}>Last Name</label><input type="text" required className={inputClasses} value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} /></div>
                                    <div><label className={labelClasses}>Email Address</label><input type="email" required className={inputClasses} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                                    <div><label className={labelClasses}>Phone Number</label><input type="tel" required className={inputClasses} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-4"><h2 className="text-2xl font-bold text-slate-900">Professional Profile</h2><p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Qualifications & Experience</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelClasses}>Applying for Position</label>
                                        <select className={inputClasses} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                                            <option>Care Assistant</option>
                                            <option>Senior Carer</option>
                                            <option>Registered Nurse</option>
                                        </select>
                                    </div>
                                    <div><label className={labelClasses}>Years of Experience</label>
                                        <select className={inputClasses} value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})}>
                                            <option>Less than 1 year</option>
                                            <option>1-3 years</option>
                                            <option>3-5 years</option>
                                            <option>5+ years</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2"><label className={labelClasses}>Degrees / Certifications</label><textarea className={`${inputClasses} h-24`} placeholder="Nursing degree, NVQ level, First Aid, etc." value={formData.qualifications} onChange={e => setFormData({...formData, qualifications: e.target.value})} /></div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-4"><h2 className="text-2xl font-bold text-slate-900">Logistics</h2><p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Right to work & mobility</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelClasses}>Region of Interest</label>
                                        <select className={inputClasses} value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})}>
                                            <option>Costa del Sol</option>
                                            <option>Costa Blanca</option>
                                            <option>Costa Almeria</option>
                                            <option>Costa Calida</option>
                                        </select>
                                    </div>
                                    <div><label className={labelClasses}>Do you have a car?</label>
                                        <select className={inputClasses} value={formData.hasCar} onChange={e => setFormData({...formData, hasCar: e.target.value})}>
                                            <option>Yes</option>
                                            <option>No</option>
                                        </select>
                                    </div>
                                    <div><label className={labelClasses}>Spanish Right to Work (NIE/TIE)?</label>
                                        <select className={inputClasses} value={formData.hasNie} onChange={e => setFormData({...formData, hasNie: e.target.value})}>
                                            <option>Yes</option>
                                            <option>No / In Progress</option>
                                        </select>
                                    </div>
                                    <div><label className={labelClasses}>Availability Pattern</label>
                                        <select className={inputClasses} value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}>
                                            <option>Full-time</option>
                                            <option>Part-time / Hourly</option>
                                            <option>Live-in Only</option>
                                            <option>Weekends Only</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-4"><h2 className="text-2xl font-bold text-slate-900">Documents & Finalize</h2><p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Compliance check</p></div>
                                <div className="bg-slate-50 p-8 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center text-center group hover:border-rose-300 transition-colors cursor-pointer">
                                    <Upload size={32} className="text-slate-400 mb-2 group-hover:text-rose-500 transition-colors" />
                                    <p className="text-sm font-bold text-slate-700">Upload your CV / Portfolio</p>
                                    <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">PDF or DOCX (Max 5MB)</p>
                                </div>
                                <div className="flex items-start gap-4">
                                    <input type="checkbox" required className="mt-1 w-5 h-5 text-rose-600 rounded" />
                                    <label className="text-xs text-slate-500 leading-relaxed font-medium">I agree to the processing of my professional data for recruitment purposes by Angels Nursing Care. I confirm all details provided are accurate.</label>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between pt-12 mt-12 border-t border-slate-100">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="px-8 py-4 font-bold text-xs uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center">
                                    <ChevronLeft size={16} className="mr-2" /> Back
                                </button>
                            ) : <div></div>}

                            {step < 4 ? (
                                <button type="button" onClick={nextStep} className="bg-slate-950 text-white font-bold py-5 px-10 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-rose-600 transition-all flex items-center shadow-lg">
                                    Continue <ChevronRight size={16} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" disabled={isSubmitting} className="bg-rose-600 text-white px-12 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-950 transition-all flex items-center shadow-xl disabled:opacity-50">
                                    {isSubmitting ? <><Loader2 size={16} className="mr-2 animate-spin" /> Processing...</> : <>Submit Application <CheckCircle size={16} className="ml-2" /></>}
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
