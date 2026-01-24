
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    Users, ChevronRight, Navigation, MapPin, Calendar, Activity, 
    Stethoscope, AlertCircle, Info, Clock, ShieldCheck,
    ChevronLeft, Heart, Home, Moon, Sun, Star, ClipboardList, Lock, Loader2,
    Sparkles, Check
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { Region } from '../types';

const PublicAppointmentRequest: React.FC = () => {
    const { t, language } = useLanguage();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [assignedNurse, setAssignedNurse] = useState<{name: string, region: string} | null>(null);
    
    // Form State
    const [bookingFor, setBookingFor] = useState<'Self' | 'Family'>('Family');
    const [formData, setFormData] = useState({
        requesterName: '',
        requesterPhone: '',
        requesterEmail: '',
        patientFirstName: '',
        patientLastName: '',
        patientDob: '',
        patientGender: 'Female',
        address: '',
        city: '',
        region: 'Costa del Sol' as Region,
        postalCode: '',
        careType: 'Hourly' as 'Hourly' | 'Daily' | 'Night' | 'Live-in',
        preferredStartDate: '',
        specificNeeds: [] as string[], 
        notes: ''
    });

    // Auto-fill patient name if "Self" is selected
    useEffect(() => {
        if (bookingFor === 'Self') {
            const nameParts = formData.requesterName.trim().split(' ');
            setFormData(prev => ({
                ...prev,
                patientFirstName: nameParts[0] || '',
                patientLastName: nameParts.slice(1).join(' ') || '',
            }));
        }
    }, [bookingFor, formData.requesterName]);

    const handleSpecificNeedToggle = (need: string) => {
        setFormData(prev => {
            if (prev.specificNeeds.includes(need)) {
                return { ...prev, specificNeeds: prev.specificNeeds.filter(n => n !== need) };
            }
            return { ...prev, specificNeeds: [...prev.specificNeeds, need] };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        
        // Ensure all fields are packed for the backend
        const payload = {
            ...formData,
            requesterType: bookingFor
        };

        try {
            const response: any = await api.appointment.create(payload);
            
            // Logic to determine name displayed based on region
            let nurseName = "Regional Lead Nurse";
            if (formData.region === 'Costa Blanca') nurseName = "Nicola Wakeman";
            if (formData.region === 'Costa Almeria') nurseName = "Kath Pope";
            if (formData.region === 'Costa del Sol') nurseName = "Debra Smith";

            setAssignedNurse({ name: nurseName, region: formData.region });
            
            // Deliberate pause to show the "Submitting" animation for a professional feel
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            setIsSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            console.error(error);
            alert("We encountered an issue processing your clinical request. Please contact our Marbella office directly at +34 951 123 456.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const careTypes = [
        { id: 'Hourly', label: 'Hourly Visits', desc: '1-2 hours per day', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
        { id: 'Daily', label: 'Daily Support', desc: '4-8 hour blocks', icon: Sun, color: 'text-amber-600', bg: 'bg-amber-50' },
        { id: 'Night', label: 'Night Care', desc: 'Overnight monitoring', icon: Moon, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { id: 'Live-in', label: 'Live-in Care', desc: '24/7 Premium Support', icon: Home, color: 'text-rose-600', bg: 'bg-rose-50' },
    ];

    const inputClasses = "w-full p-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 shadow-sm";
    const labelClasses = "block text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-2 ml-1";

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
                <div className="bg-white p-12 md:p-20 rounded-[4rem] shadow-[0_32px_128px_-16px_rgba(225,29,72,0.1)] text-center max-w-2xl w-full border border-rose-100 animate-in zoom-in-95 duration-700 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-rose-500 to-red-600"></div>
                    
                    <div className="w-24 h-24 bg-rose-50 rounded-[2rem] flex items-center justify-center mx-auto mb-10 shadow-lg shadow-rose-100 rotate-12 transition-transform hover:rotate-0 duration-500 border-2 border-white">
                        <HeartHandshake size={48} className="text-rose-600" />
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6 tracking-tight leading-tight">
                        Thank You <br/>
                        <span className="italic text-rose-600 font-normal text-3xl">Assessment Requested.</span>
                    </h1>
                    
                    <div className="space-y-6 text-slate-600 mb-12 leading-relaxed font-medium text-lg">
                        <p>Your clinical inquiry for <strong>{formData.careType} Support</strong> has been registered for the <strong>{formData.region}</strong> division.</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left mt-8">
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-col items-center text-center">
                                <div className="p-3 bg-white rounded-2xl shadow-sm mb-3">
                                    <ShieldCheck size={28} className="text-emerald-500" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm mb-1 uppercase tracking-tight">Lead Nurse Alerted</h3>
                                <p className="text-xs text-slate-500"><strong>{assignedNurse?.name || 'Debra Smith'}</strong></p>
                                <p className="text-[10px] text-slate-400 mt-1">{formData.region} Operations</p>
                            </div>
                            
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-col items-center text-center">
                                <div className="p-3 bg-white rounded-2xl shadow-sm mb-3">
                                    <Phone size={28} className="text-blue-500" />
                                </div>
                                <h3 className="font-bold text-slate-800 text-sm mb-1 uppercase tracking-tight">Direct Callback</h3>
                                <p className="text-xs text-slate-500">Within 24 Hours</p>
                                <p className="text-[10px] text-slate-400 mt-1">To: {formData.requesterPhone}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/" className="w-full sm:w-auto inline-flex items-center justify-center bg-slate-950 text-white px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] hover:bg-rose-600 transition-all shadow-xl active:scale-95 group">
                            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Return to Home
                        </Link>
                        <a href="tel:+34951123456" className="w-full sm:w-auto inline-flex items-center justify-center bg-white border border-slate-200 text-slate-700 px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] hover:bg-slate-50 transition-all">
                            Emergency Contact
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-950 selection:bg-rose-100">
            {/* BRANDED HEADER */}
            <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 py-4 px-6 shadow-sm">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/20 group-hover:scale-105 transition-transform">
                            <HeartHandshake size={28} className="text-white" />
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-lg font-bold tracking-tight leading-none text-slate-900">Angels</span>
                            <span className="text-sm font-light leading-none text-rose-600">Nursing Care</span>
                        </div>
                    </Link>
                    <Link to="/" className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-2">
                        <ArrowLeft size={14} /> Exit Onboarding
                    </Link>
                </div>
            </header>

            <main className="pt-36 pb-24 px-6 max-w-6xl mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 border border-rose-100 rounded-full text-[10px] font-bold text-rose-700 uppercase tracking-widest mb-2">
                        <Stethoscope size={12} /> Elite Intake Process
                    </div>
                    <h1 className="text-5xl md:text-6xl font-serif font-bold text-slate-950 tracking-tight leading-tight">
                        Initial <span className="italic text-slate-400 font-normal">Assessment.</span>
                    </h1>
                    <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
                        Complete this clinical intake form. Your information is encrypted and sent directly to our Regional Lead Nurse for assessment planning.
                    </p>
                </div>

                {/* PROGRESS BAR */}
                <div className="max-w-xl mx-auto mb-16 px-4">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 rounded-full"></div>
                        <div className={`absolute top-1/2 left-0 h-1 bg-rose-600 -translate-y-1/2 rounded-full transition-all duration-700 ease-in-out`} style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
                        {[
                            { n: 1, label: 'Contact', icon: User },
                            { n: 2, label: 'Location', icon: MapPin },
                            { n: 3, label: 'Clinical', icon: ClipboardList }
                        ].map((s) => (
                            <div key={s.n} className="relative z-10 flex flex-col items-center">
                                <div className={`
                                    w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-all duration-500 border-2
                                    ${step === s.n ? 'bg-rose-600 text-white border-rose-600 shadow-xl shadow-rose-500/30 scale-110' : 
                                      step > s.n ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg' : 'bg-white border-slate-200 text-slate-400'}
                                `}>
                                    {step > s.n ? <Check size={20} /> : <s.icon size={18} />}
                                </div>
                                <span className={`absolute -bottom-8 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest ${step >= s.n ? 'text-slate-900' : 'text-slate-400'}`}>
                                    {s.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FORM CONTAINER */}
                <div className="bg-white rounded-[4rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden mt-12">
                    <form onSubmit={handleSubmit} className="p-8 md:p-20">
                        
                        {/* STEP 1: CONTACT DETAILS */}
                        {step === 1 && (
                            <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Requester Information</h2>
                                    <p className="text-sm text-slate-500">Who is initiating this clinical inquiry?</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                                    <button 
                                        type="button" 
                                        onClick={() => setBookingFor('Family')} 
                                        className={`group p-8 rounded-[2.5rem] border-2 text-center transition-all ${bookingFor === 'Family' ? 'border-rose-600 bg-rose-50 ring-8 ring-rose-500/5' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-white'}`}
                                    >
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${bookingFor === 'Family' ? 'bg-rose-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}>
                                            <Users size={32} />
                                        </div>
                                        <div className={`font-bold text-lg ${bookingFor === 'Family' ? 'text-rose-950' : 'text-slate-600'}`}>Family Member</div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-widest">Booking for a relative</p>
                                    </button>

                                    <button 
                                        type="button" 
                                        onClick={() => setBookingFor('Self')} 
                                        className={`group p-8 rounded-[2.5rem] border-2 text-center transition-all ${bookingFor === 'Self' ? 'border-rose-600 bg-rose-50 ring-8 ring-rose-500/5' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-white'}`}
                                    >
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${bookingFor === 'Self' ? 'bg-rose-600 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-200'}`}>
                                            <User size={32} />
                                        </div>
                                        <div className={`font-bold text-lg ${bookingFor === 'Self' ? 'text-rose-950' : 'text-slate-600'}`}>For Myself</div>
                                        <p className="text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-widest">Booking for yourself</p>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-slate-100">
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>Your Full Name</label>
                                        <input type="text" required className={inputClasses} placeholder="Full Name" value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>Contact Phone</label>
                                        <input type="tel" required className={inputClasses} placeholder="+34 000 000 000" value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} />
                                    </div>
                                    <div className="md:col-span-2 space-y-1.5">
                                        <label className={labelClasses}>Contact Email</label>
                                        <input type="email" required className={inputClasses} placeholder="email@example.com" value={formData.requesterEmail} onChange={e => setFormData({...formData, requesterEmail: e.target.value})} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: LOCATION & PATIENT DETAILS */}
                        {step === 2 && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Patient Details</h2>
                                    <p className="text-sm text-slate-500">Where will the care be provided?</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>First Name</label>
                                        <input type="text" required className={inputClasses} placeholder="Patient First Name" value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>Last Name</label>
                                        <input type="text" required className={inputClasses} placeholder="Patient Last Name" value={formData.patientLastName} onChange={e => setFormData({...formData, patientLastName: e.target.value})} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>Date of Birth</label>
                                        <input type="date" required className={inputClasses} value={formData.patientDob} onChange={e => setFormData({...formData, patientDob: e.target.value})} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>Region</label>
                                        <select className={inputClasses} value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as Region})}>
                                            <option value="Costa del Sol">Costa del Sol</option>
                                            <option value="Costa Blanca">Costa Blanca</option>
                                            <option value="Costa Almeria">Costa Almeria</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-200 shadow-inner space-y-6">
                                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><MapPin size={18} className="text-rose-600"/> Private Residence Address</h3>
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label className={labelClasses}>Street Address / Urbanization</label>
                                            <input type="text" required placeholder="Street Name, House Number, Apt" className={inputClasses} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className={labelClasses}>City / Town</label>
                                                <input type="text" required placeholder="City" className={inputClasses} value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className={labelClasses}>Postal Code</label>
                                                <input type="text" required placeholder="Postcode" className={inputClasses} value={formData.postalCode} onChange={e => setFormData({...formData, postalCode: e.target.value})} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: CLINICAL NEEDS (FINAL) */}
                        {step === 3 && (
                            <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="text-center">
                                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Required Care Configuration</h2>
                                    <p className="text-sm text-slate-500">Select the frequency and medical context of care.</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {careTypes.map((type) => (
                                        <button 
                                            key={type.id} 
                                            type="button" 
                                            onClick={() => setFormData({...formData, careType: type.id as any})}
                                            className={`p-6 rounded-[2.5rem] border-2 text-left transition-all relative ${formData.careType === type.id ? 'border-rose-600 bg-rose-50 ring-4 ring-rose-500/10 shadow-xl' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                                        >
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${type.bg} ${type.color} border border-black/5 shadow-sm`}>
                                                <type.icon size={22} />
                                            </div>
                                            <div className={`font-bold text-sm ${formData.careType === type.id ? 'text-rose-950' : 'text-slate-700'}`}>{type.label}</div>
                                            <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">{type.desc}</div>
                                            {formData.careType === type.id && <div className="absolute top-4 right-4 text-rose-600"><CheckCircle size={20} /></div>}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-slate-100">
                                    <div className="space-y-6">
                                        <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <Activity size={14} className="text-rose-500" /> Medical Focus
                                        </h3>
                                        <div className="grid grid-cols-1 gap-3">
                                            {[
                                                { id: 'Personal Care', label: 'Hygiene & Dressing Support' },
                                                { id: 'Medication', label: 'Medication Management' },
                                                { id: 'Dementia', label: 'Dementia & Cognitive Support' },
                                                { id: 'Post-Op', label: 'Post-Operative Recovery' }
                                            ].map(need => (
                                                <button 
                                                    key={need.id} 
                                                    type="button" 
                                                    onClick={() => handleSpecificNeedToggle(need.id)} 
                                                    className={`
                                                        p-4 text-xs font-bold rounded-2xl text-left border-2 transition-all flex items-center justify-between
                                                        ${formData.specificNeeds.includes(need.id) ? 'bg-rose-50 border-rose-600 text-rose-950 shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white'}
                                                    `}
                                                >
                                                    {need.label}
                                                    {formData.specificNeeds.includes(need.id) ? <CheckCircle size={16} className="text-rose-600"/> : <div className="w-4 h-4 rounded-full border border-slate-300"></div>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="space-y-2">
                                            <label className={labelClasses}>Preferred Start Date</label>
                                            <input type="date" className={inputClasses} value={formData.preferredStartDate} onChange={e => setFormData({...formData, preferredStartDate: e.target.value})} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className={labelClasses}>Clinical Notes / Medical History</label>
                                            <textarea 
                                                className={`${inputClasses} min-h-[160px] resize-none pt-4`} 
                                                placeholder="Provide relevant medical history for the Lead Nurse..."
                                                value={formData.notes} 
                                                onChange={e => setFormData({...formData, notes: e.target.value})} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* NAV ACTIONS */}
                        <div className="flex flex-col sm:flex-row justify-between pt-16 border-t border-slate-100 mt-12 gap-4">
                            {step > 1 ? (
                                <button 
                                    type="button" 
                                    onClick={() => { setStep(step - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                    className="inline-flex items-center justify-center text-slate-400 font-bold hover:text-slate-900 px-10 py-5 transition-colors text-xs uppercase tracking-widest"
                                    disabled={isSubmitting}
                                >
                                    <ChevronLeft size={18} className="mr-2" /> Back
                                </button>
                            ) : (
                                <div className="hidden sm:block"></div>
                            )}

                            {step < 3 ? (
                                <button 
                                    type="button" 
                                    onClick={() => { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                    className="bg-slate-950 text-white font-bold py-5 px-14 rounded-3xl hover:bg-rose-600 transition-all shadow-2xl flex items-center justify-center group active:scale-95 text-xs uppercase tracking-[0.2em]"
                                >
                                    Continue <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </button>
                            ) : (
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="bg-rose-600 text-white font-bold py-5 px-14 rounded-3xl hover:bg-slate-950 transition-all shadow-2xl shadow-rose-500/20 flex items-center justify-center active:scale-95 text-xs uppercase tracking-[0.2em] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <><Loader2 size={18} className="mr-2 animate-spin" /> Submitting Request...</>
                                    ) : (
                                        <>Confirm Clinical Request <CheckCircle size={18} className="ml-2" /></>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="mt-20 text-center flex flex-wrap justify-center items-center gap-8 md:gap-12 grayscale opacity-40">
                    <div className="flex items-center gap-2 font-bold text-[10px] tracking-widest uppercase">
                        <ShieldCheck size={14} className="text-emerald-600" /> Secure Protocol
                    </div>
                    <div className="flex items-center gap-2 font-bold text-[10px] tracking-widest uppercase">
                        <Lock size={14} className="text-emerald-600" /> AES-256 Encryption
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PublicAppointmentRequest;
