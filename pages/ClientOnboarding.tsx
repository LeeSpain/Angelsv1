import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle, User, MapPin, Activity, FileSignature, 
    ArrowRight, ChevronLeft, Save, AlertCircle, CreditCard, Stethoscope, Phone, Check,
    ClipboardList, Users, ShieldCheck, Heart, Info, Clock, AlertTriangle, Zap
} from 'lucide-react';
import { mockClients } from '../services/mockData';
import { Client } from '../types';

const ClientOnboarding: React.FC = () => {
    const { id } = useParams<{ id: string }>(); 
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    
    const [formData, setFormData] = useState<Partial<Client> & { medicationsList?: string, billingPreference?: string, secondaryContacts?: string, dailyRoutine?: string }>({
        dob: '',
        gender: 'Female',
        nationality: '',
        nie: '',
        address: '',
        city: '',
        postalCode: '',
        region: 'Costa del Sol',
        phone: '',
        email: '',
        accessInstructions: '',
        keySafeCode: '',
        primaryCondition: '',
        allergies: [],
        medicationsList: '', 
        gpName: '',
        gpClinic: '',
        gpPhone: '',
        dnrStatus: false,
        billingPreference: 'Private',
        billingType: 'Private',
        dailyRoutine: '',
        secondaryContacts: ''
    });

    const [clientName, setClientName] = useState('');

    useEffect(() => {
        const existingClient = mockClients.find(c => c.id === id);
        if (existingClient) {
            setClientName(`${existingClient.firstName} ${existingClient.lastName}`);
            setFormData(prev => ({
                ...prev,
                firstName: existingClient.firstName,
                lastName: existingClient.lastName,
                email: existingClient.email || '',
                phone: existingClient.phone || '',
                city: existingClient.city || '',
                region: existingClient.region || 'Costa del Sol',
            }));
        }
    }, [id]);

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => {
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (step < 6) {
            nextStep();
            return;
        }

        const clientIndex = mockClients.findIndex(c => c.id === id);
        if (clientIndex !== -1) {
            const medsArray = formData.medicationsList?.split('\n').filter(m => m.trim() !== '').map(m => ({
                name: m, dosage: 'As directed', frequency: 'Daily', active: true
            })) || [];

            mockClients[clientIndex] = {
                ...mockClients[clientIndex],
                ...formData as Client,
                status: 'Active', 
            };
        }

        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-12 rounded-[3rem] shadow-3xl text-center max-w-xl w-full border border-emerald-100 animate-in zoom-in-95 duration-700">
                    <div className="w-24 h-24 bg-emerald-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <CheckCircle size={48} className="text-emerald-600" />
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-slate-900 mb-4">Onboarding Complete.</h1>
                    <p className="text-slate-600 mb-10 text-lg leading-relaxed">
                        Thank you for providing these vital details. Your care profile is now fully synchronized with the <strong>Angels Nursing</strong> clinical management system.
                    </p>
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 mb-10">
                        <div className="flex items-center justify-center gap-2 text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                            <ShieldCheck size={14} className="text-emerald-500" /> Secure Data Transmission Verified
                        </div>
                    </div>
                    <button onClick={() => navigate('/')} className="w-full bg-slate-950 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-rose-600 shadow-2xl transition-all active:scale-95">
                        Return to Homepage
                    </button>
                </div>
            </div>
        );
    }

    const inputClasses = "w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all text-sm font-bold text-slate-800 placeholder:text-slate-400 shadow-inner";
    const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

    return (
        <div className="min-h-screen bg-slate-100 py-12 px-4 font-sans">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-rose-600 uppercase tracking-widest mb-4 shadow-sm">
                        <Activity size={12} className="animate-pulse" /> Patient Registry Portal
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-slate-950 mb-2">Angels Care Admission</h1>
                    <p className="text-slate-500 font-medium">Complete Intake for <span className="font-bold text-rose-600 underline underline-offset-4 decoration-2">{clientName}</span></p>
                </div>

                <div className="flex justify-between mb-12 px-6 relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2"></div>
                    {[
                        { s: 1, label: 'Identity', icon: User },
                        { s: 2, label: 'Home', icon: MapPin },
                        { s: 3, label: 'Clinical', icon: Stethoscope },
                        { s: 4, label: 'Medical', icon: Activity },
                        { s: 5, label: 'Routine', icon: ClipboardList },
                        { s: 6, label: 'Consent', icon: FileSignature },
                    ].map((item) => (
                        <div key={item.s} className={`flex flex-col items-center z-10 ${step === item.s ? 'text-rose-600' : step > item.s ? 'text-emerald-500' : 'text-slate-300'}`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 border-2 transition-all shadow-md ${
                                step === item.s ? 'border-rose-600 bg-white scale-110' : 
                                step > item.s ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'
                            }`}>
                                {step > item.s ? <Check size={20} /> : <item.icon size={20} />}
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-tighter hidden sm:block">{item.label}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-[3rem] shadow-3xl border border-slate-200 overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
                        <div className="h-full bg-rose-600 transition-all duration-1000" style={{ width: `${(step / 6) * 100}%` }}></div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* STEP 1: IDENTITY */}
                        {step === 1 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Identity & Legal</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 01 of 06</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>Date of Birth</label><input type="date" required className={inputClasses} value={formData.dob} onChange={e => handleInputChange('dob', e.target.value)} /></div>
                                    <div><label className={labelClasses}>Legal Gender</label><select className={inputClasses} value={formData.gender} onChange={e => handleInputChange('gender', e.target.value)}><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></div>
                                    <div><label className={labelClasses}>Nationality</label><input type="text" required className={inputClasses} value={formData.nationality} onChange={e => handleInputChange('nationality', e.target.value)} placeholder="e.g. British" /></div>
                                    <div><label className={labelClasses}>ID Number (NIE / DNI / Passport)</label><input type="text" required className={inputClasses} value={formData.nie} onChange={e => handleInputChange('nie', e.target.value)} /></div>
                                </div>
                                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200"><h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-4 flex items-center"><Zap size={14} className="mr-2 text-rose-500" /> Direct Communication</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label className={labelClasses}>Client Phone</label><input type="tel" className={inputClasses} value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} placeholder="+34..." /></div><div><label className={labelClasses}>Primary Email</label><input type="email" className={inputClasses} value={formData.email} onChange={e => handleInputChange('email', e.target.value)} placeholder="name@example.com" /></div></div></div>
                            </div>
                        )}

                        {/* STEP 2: HOME LOGISTICS */}
                        {step === 2 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Home Logistics & Access</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 02 of 06</p>
                                </div>
                                <div><label className={labelClasses}>Full Residential Address</label><input type="text" required className={inputClasses} value={formData.address} onChange={e => handleInputChange('address', e.target.value)} placeholder="Street, Urbanization, House No." /></div>
                                <div className="grid grid-cols-2 gap-8"><div><label className={labelClasses}>City / Area</label><input type="text" required className={inputClasses} value={formData.city} onChange={e => handleInputChange('city', e.target.value)} /></div><div><label className={labelClasses}>Postal Code</label><input type="text" required className={inputClasses} value={formData.postalCode} onChange={e => handleInputChange('postalCode', e.target.value)} /></div></div>
                                <div className="bg-rose-50 p-8 rounded-[2rem] border border-rose-100 shadow-inner relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5"><MapPin size={80} /></div>
                                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div><label className="block text-[10px] font-black text-rose-900 uppercase tracking-widest mb-2 ml-1">Key Safe Code</label><input type="text" className="w-full p-4 rounded-xl border border-rose-200 bg-white focus:ring-4 focus:ring-rose-500/10 outline-none text-lg font-mono font-bold tracking-widest text-rose-900" value={formData.keySafeCode} onChange={e => handleInputChange('keySafeCode', e.target.value)} placeholder="XXXX" /></div>
                                        <div><label className="block text-[10px] font-black text-rose-900 uppercase tracking-widest mb-2 ml-1">Gate / Alarm Instructions</label><input type="text" className="w-full p-4 rounded-xl border border-rose-200 bg-white focus:ring-4 focus:ring-rose-500/10 outline-none text-sm font-bold" value={formData.accessInstructions} onChange={e => handleInputChange('accessInstructions', e.target.value)} placeholder="e.g. Alarm code 5555" /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: CLINICAL GP */}
                        {step === 3 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Clinical Supervision</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 03 of 06</p>
                                </div>
                                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-200 space-y-8">
                                    <h3 className="text-sm font-black text-slate-700 uppercase tracking-[0.2em] flex items-center border-b border-slate-200 pb-4"><Stethoscope size={18} className="mr-3 text-rose-500"/> GP / Doctor Network</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div><label className={labelClasses}>Primary Physician Name</label><input type="text" className={inputClasses} value={formData.gpName} onChange={e => handleInputChange('gpName', e.target.value)} /></div>
                                        <div><label className={labelClasses}>Medical Centre / Hospital</label><input type="text" className={inputClasses} value={formData.gpClinic} onChange={e => handleInputChange('gpClinic', e.target.value)} /></div>
                                        <div className="md:col-span-2"><label className={labelClasses}>Emergency Physician Phone</label><input type="tel" className={inputClasses} value={formData.gpPhone} onChange={e => handleInputChange('gpPhone', e.target.value)} placeholder="+34..." /></div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 p-6 bg-red-50 border border-red-100 rounded-2xl">
                                    <AlertTriangle className="text-red-600 shrink-0" size={24} />
                                    <div><label className="text-sm font-bold text-red-900 block mb-1">DNR (Do Not Resuscitate)</label><p className="text-xs text-red-700 mb-4 leading-relaxed">Does the patient have a formal Spanish 'Voluntades Anticipadas' (Living Will) or DNR order?</p><div className="flex gap-4"><button type="button" onClick={() => handleInputChange('dnrStatus', true)} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${formData.dnrStatus ? 'bg-red-600 text-white shadow-lg' : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'}`}>Yes, In Place</button><button type="button" onClick={() => handleInputChange('dnrStatus', false)} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${!formData.dnrStatus ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>None / Not Active</button></div></div>
                                </div>
                            </div>
                        )}

                        {/* STEP 4: MEDICAL PROFILE */}
                        {step === 4 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Active Medical Needs</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 04 of 06</p>
                                </div>
                                <div><label className={labelClasses}>Diagnosed Conditions & Surgeries</label><textarea rows={3} className={`${inputClasses} h-32 pt-4`} value={formData.primaryCondition} onChange={e => handleInputChange('primaryCondition', e.target.value)} placeholder="Please list all chronic conditions, recent operations, or mobility limitations..." /></div>
                                <div><label className={labelClasses}>Current Medications List</label><textarea rows={4} className={`${inputClasses} h-40 pt-4`} value={formData.medicationsList} onChange={e => handleInputChange('medicationsList', e.target.value)} placeholder="Include Name, Dosage, and Frequency (e.g. Amlodipine 5mg, 1x Morning)..." /></div>
                                <div><label className={labelClasses}>Drug & Food Allergies</label><input type="text" className={inputClasses} placeholder="e.g. Penicillin, Latex, Nuts" onBlur={e => handleInputChange('allergies', e.target.value.split(',').map(s => s.trim()))} /></div>
                            </div>
                        )}

                        {/* STEP 5: ROUTINE & PREFERENCES */}
                        {step === 5 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Daily Routine & Billing</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 05 of 06</p>
                                </div>
                                <div><label className={labelClasses}>Family / Emergency Contacts</label><textarea rows={2} className={`${inputClasses} h-24 pt-4`} value={formData.secondaryContacts} onChange={e => handleInputChange('secondaryContacts', e.target.value)} placeholder="Names and phone numbers for spouses, children, or friends..." /></div>
                                <div><label className={labelClasses}>The Patient's Daily Routine</label><textarea rows={3} className={`${inputClasses} h-32 pt-4`} value={formData.dailyRoutine} onChange={e => handleInputChange('dailyRoutine', e.target.value)} placeholder="Tell us about typical wake times, meal preferences, likes/dislikes, pets, or hobbies..." /></div>
                                <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100">
                                    <h3 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-6 flex items-center"><CreditCard size={14} className="mr-2" /> Billing Preference</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <label className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${formData.billingPreference === 'Private' ? 'bg-white border-emerald-500 shadow-md' : 'bg-slate-50 border-transparent hover:bg-emerald-100/50'}`}>
                                            <input type="radio" name="billing" value="Private" checked={formData.billingPreference === 'Private'} onChange={e => handleInputChange('billingPreference', e.target.value)} className="w-5 h-5 text-emerald-600" />
                                            <div><p className="font-bold text-slate-800 text-sm leading-none">Private Individual</p><p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Direct Bank Transfer</p></div>
                                        </label>
                                        <label className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${formData.billingPreference === 'Insurance' ? 'bg-white border-emerald-500 shadow-md' : 'bg-slate-50 border-transparent hover:bg-emerald-100/50'}`}>
                                            <input type="radio" name="billing" value="Insurance" checked={formData.billingPreference === 'Insurance'} onChange={e => handleInputChange('billingPreference', e.target.value)} className="w-5 h-5 text-emerald-600" />
                                            <div><p className="font-bold text-slate-800 text-sm leading-none">Health Insurance</p><p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Requires Approval Code</p></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 6: CONSENT */}
                        {step === 6 && (
                            <div className="p-10 md:p-16 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="border-b border-slate-100 pb-6 mb-2">
                                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Legal Consent & Seal</h2>
                                    <p className="text-slate-400 text-sm font-medium mt-1 uppercase tracking-widest text-[10px]">Step 06 of 06</p>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start p-5 bg-slate-50 rounded-2xl border border-slate-200 transition-colors group hover:border-rose-300">
                                        <input type="checkbox" required className="mt-1 w-6 h-6 text-rose-600 rounded-lg border-slate-300 focus:ring-rose-500" />
                                        <label className="ml-4 text-sm text-slate-600 font-medium leading-relaxed">I consent to <strong>Angels Nursing Care S.L.</strong> storing my clinical and personal data in compliance with the <strong>LOPDGDD (Spanish Data Protection Act)</strong> and EU GDPR.</label>
                                    </div>
                                    <div className="flex items-start p-5 bg-slate-50 rounded-2xl border border-slate-200 transition-colors group hover:border-rose-300">
                                        <input type="checkbox" required className="mt-1 w-6 h-6 text-rose-600 rounded-lg border-slate-300 focus:ring-rose-500" />
                                        <label className="ml-4 text-sm text-slate-600 font-medium leading-relaxed">I authorize Angels nursing staff to access my property for scheduled visits and perform the medical duties as outlined in my care plan.</label>
                                    </div>
                                    <div className="flex items-start p-5 bg-slate-50 rounded-2xl border border-slate-200 transition-colors group hover:border-rose-300">
                                        <input type="checkbox" required className="mt-1 w-6 h-6 text-rose-600 rounded-lg border-slate-300 focus:ring-rose-500" />
                                        <label className="ml-4 text-sm text-slate-600 font-medium leading-relaxed">I confirm that all information provided is clinically accurate and complete to the best of my knowledge.</label>
                                    </div>
                                </div>
                                <div className="mt-10 p-8 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50 flex flex-col items-center justify-center text-center">
                                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-md mb-4 text-slate-400"><FileSignature size={28} /></div>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest max-w-xs">By clicking Finalise, you are digitally signing this registry record.</p>
                                </div>
                            </div>
                        )}

                        <div className="px-10 md:px-16 py-8 bg-slate-50 border-t border-slate-100 flex justify-between items-center shrink-0">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="flex items-center text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-900 transition-colors">
                                    <ChevronLeft size={20} className="mr-1" /> Back
                                </button>
                            ) : <div/>}

                            {step < 6 ? (
                                <button type="button" onClick={nextStep} className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-bold uppercase tracking-widest text-[11px] flex items-center shadow-2xl hover:bg-rose-600 transition-all active:scale-95">
                                    Continue <ArrowRight size={18} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" className="bg-emerald-600 text-white px-12 py-4 rounded-2xl font-bold uppercase tracking-widest text-[11px] flex items-center shadow-2xl hover:bg-slate-950 transition-all active:scale-95">
                                    <Save size={18} className="mr-2" /> Finalise Admission
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="text-center mt-12 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Angels Nursing Agency S.L. • Secure Clinical Intake</div>
            </div>
        </div>
    );
};

export default ClientOnboarding;