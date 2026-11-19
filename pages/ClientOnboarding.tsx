
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle, User, MapPin, Activity, FileSignature, 
    ArrowRight, ChevronLeft, Save, AlertCircle, CreditCard, Stethoscope, Phone, Check,
    ClipboardList, Users, ShieldCheck, Heart, Info, Clock, AlertTriangle, Zap,
    Shield
} from 'lucide-react';
import { mockClients } from '../services/mockData';
import { api } from '../services/api';
import { Client } from '../types';
import { displayRegion } from '../config/regions';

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
        region: 'Almería' as Client['region'],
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
                region: (displayRegion(existingClient.region) || 'Almería') as Client['region'],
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

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (step < 6) { nextStep(); return; }

        setIsSubmitting(true);
        try {
            if (id) {
                await api.clients.update(id, {
                    ...formData,
                    status: 'Active',
                });
            } else {
                await api.clients.create({
                    ...formData,
                    firstName: formData.firstName || clientName.split(' ')[0],
                    lastName: formData.lastName || clientName.split(' ').slice(1).join(' '),
                    status: 'Active',
                });
            }
            setIsSubmitted(true);
        } catch (error) {
            console.error('Client onboarding save failed:', error);
            alert('Failed to save client data. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-6 font-sans">
                <div className="bg-card p-12 rounded-xl shadow-2xl text-center max-w-xl w-full border animate-in zoom-in-95 duration-700 relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-status-active"></div>
                    <div className="w-20 h-20 bg-status-active/10 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle size={40} className="text-status-active" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground mb-4">Identity Verified.</h1>
                    <p className="text-muted-foreground mb-10 text-lg leading-relaxed font-medium">
                        Your clinical dossier has been synchronized. Our lead nurse will coordinate your initial assessment shortly.
                    </p>
                    <div className="p-6 bg-muted/30 rounded-lg border mb-10 flex items-center justify-center gap-3">
                        <ShieldCheck size={18} className="text-status-active" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Encrypted Clinical Data Lock Active</span>
                    </div>
                    <button onClick={() => navigate('/')} className="w-full bg-primary text-primary-foreground py-4 rounded-lg font-bold uppercase tracking-widest text-xs hover:opacity-90 shadow-lg transition-all active:scale-95">
                        Return to Homepage
                    </button>
                </div>
            </div>
        );
    }

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50";
    const labelClasses = "block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 ml-1";

    return (
        <div className="min-h-screen bg-muted/30 py-12 px-6 font-sans antialiased">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-6">
                        <Activity size={12} className="animate-pulse" /> Secure Clinical Onboarding
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-2">Patient Intake Portal</h1>
                    <p className="text-muted-foreground font-semibold">Configuring dossiers for <span className="text-primary underline underline-offset-4 decoration-2">{clientName || 'Unregistered Recipient'}</span></p>
                </div>

                {/* Progress Tracker */}
                <div className="flex justify-between mb-16 px-4 relative max-w-2xl mx-auto">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -z-10 -translate-y-1/2"></div>
                    {[
                        { s: 1, label: 'ID', icon: User },
                        { s: 2, label: 'Home', icon: MapPin },
                        { s: 3, label: 'Liaison', icon: Stethoscope },
                        { s: 4, label: 'Medical', icon: Activity },
                        { s: 5, label: 'Billing', icon: CreditCard },
                        { s: 6, label: 'Legal', icon: FileSignature },
                    ].map((item) => (
                        <div key={item.s} className={`flex flex-col items-center z-10 ${step >= item.s ? 'text-primary' : 'text-muted'}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 border-2 transition-all shadow-sm ${
                                step === item.s ? 'border-primary bg-card scale-110' : 
                                step > item.s ? 'border-status-active bg-status-active/10 text-status-active' : 'border-border bg-card'
                            }`}>
                                {step > item.s ? <Check size={18} /> : <item.icon size={18} />}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-card rounded-xl shadow-xl border border-border overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-muted">
                        <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${(step / 6) * 100}%` }}></div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {step === 1 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Identity & Authentication</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Dossier Initialization • Section 01</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>Legal Birth Date</label><input type="date" required className={inputClasses} value={formData.dob} onChange={e => handleInputChange('dob', e.target.value)} /></div>
                                    <div><label className={labelClasses}>Clinical Gender</label><select className={inputClasses} value={formData.gender} onChange={e => handleInputChange('gender', e.target.value)}><option value="Female">Female</option><option value="Male">Male</option></select></div>
                                    <div><label className={labelClasses}>Nationality</label><input type="text" required className={inputClasses} value={formData.nationality} onChange={e => handleInputChange('nationality', e.target.value)} /></div>
                                    <div><label className={labelClasses}>Identity Protocol (NIE/Passport)</label><input type="text" required className={inputClasses} value={formData.nie} onChange={e => handleInputChange('nie', e.target.value)} /></div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Geospatial Logistics</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Operational Access • Section 02</p>
                                </div>
                                <div><label className={labelClasses}>Residential Access Address</label><input type="text" required className={inputClasses} value={formData.address} onChange={e => handleInputChange('address', e.target.value)} /></div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>Operational City</label><input type="text" required className={inputClasses} value={formData.city} onChange={e => handleInputChange('city', e.target.value)} /></div>
                                    <div><label className={labelClasses}>Postal Identifier</label><input type="text" required className={inputClasses} value={formData.postalCode} onChange={e => handleInputChange('postalCode', e.target.value)} /></div>
                                </div>
                                <div className="bg-muted/30 p-8 rounded-xl border border-border">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div><label className={labelClasses}>Digital Key Safe Protocol</label><input type="text" className="w-full bg-card border border-border rounded-lg p-4 text-lg font-mono font-black tracking-widest focus:ring-2 focus:ring-primary/20 outline-none" value={formData.keySafeCode} onChange={e => handleInputChange('keySafeCode', e.target.value)} placeholder="0000" /></div>
                                        <div><label className={labelClasses}>Perimeter Security Instructions</label><input type="text" className="w-full bg-card border border-border rounded-lg p-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" value={formData.accessInstructions} onChange={e => handleInputChange('accessInstructions', e.target.value)} /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Clinical Liaisons</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">External Coordination • Section 03</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>Registered GP Name</label><input type="text" className={inputClasses} value={formData.gpName} onChange={e => handleInputChange('gpName', e.target.value)} /></div>
                                    <div><label className={labelClasses}>Medical Facility / Clinic</label><input type="text" className={inputClasses} value={formData.gpClinic} onChange={e => handleInputChange('gpClinic', e.target.value)} /></div>
                                    <div className="md:col-span-2"><label className={labelClasses}>Clinical Contact Number</label><input type="tel" className={inputClasses} value={formData.gpPhone} onChange={e => handleInputChange('gpPhone', e.target.value)} /></div>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Medical Synthesis</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Clinical Context • Section 04</p>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <label className={labelClasses}>Primary Diagnosis / Care Needs</label>
                                        <textarea className={`${inputClasses} h-32 pt-4 resize-none`} value={formData.primaryCondition} onChange={e => handleInputChange('primaryCondition', e.target.value)} placeholder="Specify clinical conditions or daily assistance requirements..." />
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Active Medications & Frequencies</label>
                                        <textarea className={`${inputClasses} h-32 pt-4 resize-none`} value={formData.medicationsList} onChange={e => handleInputChange('medicationsList', e.target.value)} placeholder="List all current prescriptions..." />
                                    </div>
                                    <div className="bg-red-50/50 p-6 rounded-xl border border-red-100 flex items-center justify-between">
                                        <div><p className="text-xs font-bold text-red-900 uppercase">DNR Protocol</p><p className="text-[10px] text-red-600 mt-1 uppercase font-bold">Resuscitation Policy Verified?</p></div>
                                        <input type="checkbox" className="w-6 h-6 rounded text-red-600 focus:ring-red-500" checked={formData.dnrStatus} onChange={e => handleInputChange('dnrStatus', e.target.checked)} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 5 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Fiscal Architecture</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Settlement Preferences • Section 05</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <label className={labelClasses}>Billing Category</label>
                                        <select className={inputClasses} value={formData.billingType} onChange={e => handleInputChange('billingType', e.target.value)}>
                                            <option value="Private">Private Settlement</option>
                                            <option value="Insurance">Insurance Policy</option>
                                            <option value="Subsidized">Subsidized / Grant</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Invoicing Currency</label>
                                        <div className="p-4 bg-muted/50 rounded-lg text-sm font-black uppercase tracking-widest border">EURO (€)</div>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className={labelClasses}>Secondary Family Contacts</label>
                                        <textarea className={`${inputClasses} h-24 pt-4 resize-none`} value={formData.secondaryContacts} onChange={e => handleInputChange('secondaryContacts', e.target.value)} placeholder="Names, relationship, and contact details for next of kin..." />
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 6 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b border-border pb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Legal Integrity & GDPR</h2>
                                    <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Final Authorization • Section 06</p>
                                </div>
                                <div className="space-y-4">
                                    {[
                                        "Consent to data storage under LOPDGDD regulations.",
                                        "Authorization for clinical personnel to access the residence.",
                                        "Verification of clinical accuracy in all provided metrics."
                                    ].map((text, i) => (
                                        <div key={i} className="flex items-start p-5 bg-muted/30 rounded-lg border border-border group hover:border-primary/50 transition-colors">
                                            <input type="checkbox" required className="mt-1 w-5 h-5 text-primary border-border rounded focus:ring-primary" />
                                            <label className="ml-4 text-sm font-semibold text-foreground leading-relaxed">{text}</label>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-10 p-8 border-2 border-dashed border-border rounded-xl bg-muted/20 flex flex-col items-center justify-center text-center">
                                    <div className="w-12 h-12 bg-card rounded-xl flex items-center justify-center shadow-md mb-4 text-muted"><FileSignature size={24} /></div>
                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest max-w-xs">Deployment of digital signature will occur upon form finalization.</p>
                                </div>
                            </div>
                        )}

                        <div className="px-10 md:px-16 py-8 bg-muted/30 border-t border-border flex justify-between items-center">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="flex items-center text-muted-foreground font-black text-[10px] uppercase tracking-widest hover:text-foreground transition-colors">
                                    <ChevronLeft size={18} className="mr-2" /> Back
                                </button>
                            ) : <div/>}

                            {step < 6 ? (
                                <button type="button" onClick={nextStep} className="bg-primary text-primary-foreground px-10 py-4 rounded-lg font-bold uppercase tracking-widest text-[10px] flex items-center shadow-lg hover:opacity-90 active:scale-95 transition-all">
                                    Next Phase <ArrowRight size={18} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" disabled={isSubmitting} className="bg-status-active text-white px-12 py-4 rounded-lg font-bold uppercase tracking-widest text-[10px] flex items-center shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50">
                                    <Shield size={18} className="mr-2" /> {isSubmitting ? 'Saving...' : 'Finalize Roster Ingress'}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="text-center mt-12 text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Angels Nursing Infrastructure • Marbella Division</div>
            </div>
        </div>
    );
};

export default ClientOnboarding;
