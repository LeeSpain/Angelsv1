
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle, User, MapPin, Briefcase, FileText, 
    ArrowRight, ChevronLeft, Save, Upload, CreditCard, ShieldCheck, Shirt, Phone, Clock, Check,
    Scale, FileSignature, ChevronDown, ChevronUp, Globe, AlertTriangle, Loader2
} from 'lucide-react';
import { mockStaff } from '../services/mockData';
import { Staff, StaffDocument, StaffAvailability, Region } from '../types';
import { STAFF_REGIONS, displayRegion } from '../config/regions';
import { COMPANY_POLICIES, COMPANY_DETAILS } from '../config/staffPolicies';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';

const StaffOnboarding: React.FC = () => {
    const { id } = useParams<{ id: string }>(); 
    const navigate = useNavigate();
    const { t, language, setLanguage } = useLanguage();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [staffName, setStaffName] = useState('');
    
    // Policy & Signature State
    const [acceptedPolicies, setAcceptedPolicies] = useState<Set<string>>(new Set());
    const [expandedPolicies, setExpandedPolicies] = useState<Set<string>>(new Set());
    const [signatureData, setSignatureData] = useState({
        fullName: '',
        nieNif: '',
        agreedToAll: false
    });

    const [formData, setFormData] = useState<Partial<Staff>>({
        firstName: '', lastName: '', phone: '', email: '', region: 'Almería' as Region, role: 'Care Assistant',
        nif: '', socialSecurityNumber: '', address: '', city: '',
        emergencyContact: { name: '', relationship: '', phone: '' },
        bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' },
        uniformSize: '',
        vaccinations: { covid: false, flu: false, hepB: false }
    });

    const [availability, setAvailability] = useState<StaffAvailability[]>([
        { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Saturday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
        { day: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
    ]);

    const [uploadedDocs, setUploadedDocs] = useState<Set<string>>(new Set());

    useEffect(() => {
        const existingStaff = mockStaff.find(s => s.id === id);
        if (existingStaff) {
            setStaffName(`${existingStaff.firstName} ${existingStaff.lastName}`);
            setFormData(prev => ({
                ...prev,
                firstName: existingStaff.firstName,
                lastName: existingStaff.lastName,
                email: existingStaff.email,
                role: existingStaff.role || 'Care Assistant',
                region: displayRegion(existingStaff.region) as Region,
            }));
            // Pre-fill signature name for convenience
            setSignatureData(s => ({ ...s, fullName: `${existingStaff.firstName} ${existingStaff.lastName}` }));
        }
    }, [id]);

    const handleInputChange = (field: string, value: any) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent as keyof Staff] as any, [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const nextStep = () => {
        setStep(prev => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAvailabilityChange = (index: number, field: keyof StaffAvailability, value: any) => {
        const newAvail = [...availability];
        newAvail[index] = { ...newAvail[index], [field]: value };
        setAvailability(newAvail);
    };

    const [uploadedFiles, setUploadedFiles] = useState<Record<string, { name: string; size: number }>>({});

    const handleFileUpload = (category: string, file?: File) => {
        if (file) {
            setUploadedFiles(prev => ({ ...prev, [category]: { name: file.name, size: file.size } }));
        }
        setUploadedDocs(prev => new Set(prev).add(category));
    };

    const togglePolicyAccepted = (policyId: string) => {
        setAcceptedPolicies(prev => {
            const newSet = new Set(prev);
            if (newSet.has(policyId)) {
                newSet.delete(policyId);
            } else {
                newSet.add(policyId);
            }
            return newSet;
        });
    };

    const togglePolicyExpanded = (policyId: string) => {
        setExpandedPolicies(prev => {
            const newSet = new Set(prev);
            if (newSet.has(policyId)) {
                newSet.delete(policyId);
            } else {
                newSet.add(policyId);
            }
            return newSet;
        });
    };

    const allPoliciesAccepted = COMPANY_POLICIES.filter(p => p.isRequired).every(p => acceptedPolicies.has(p.id));
    const canSign = allPoliciesAccepted && signatureData.fullName.trim().length > 3 && signatureData.nieNif.trim().length > 5 && signatureData.agreedToAll;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!canSign) {
            alert(t('onboarding.policies.accept_all_required'));
            return;
        }

        setIsSubmitting(true);

        const submissionData = {
            staffId: id,
            personalDetails: {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                nif: formData.nif,
                address: formData.address,
                city: formData.city,
            },
            employmentDetails: {
                region: formData.region,
                role: formData.role,
                socialSecurityNumber: formData.socialSecurityNumber,
                bankDetails: formData.bankDetails,
            },
            availability: availability,
            emergencyContact: formData.emergencyContact,
            healthInfo: {
                uniformSize: formData.uniformSize,
                vaccinations: formData.vaccinations,
            },
            documents: Array.from(uploadedDocs).map(cat => ({ category: cat, ...(uploadedFiles[cat] || {}) })),
            policyAgreement: {
                id: `pa_${Date.now()}`,
                staffId: id,
                policyVersion: 'v2025.01',
                acceptedPolicies: Array.from(acceptedPolicies),
                signatureFullName: signatureData.fullName,
                signatureNieNif: signatureData.nieNif,
                signedAt: new Date().toISOString(),
                userAgent: navigator.userAgent,
            },
            submittedAt: new Date().toISOString(),
            status: 'Pending Review'
        };

        try {
            // Update the personnel record via master API
            if (id) {
                await api.staff.update(id, {
                    ...formData,
                    availability: availability,
                    status: 'Active',
                    complianceStatus: 'Non-Compliant' // Status until verified by HR
                });
            }

            // Simulate the final neural bridge lock
            await new Promise(resolve => setTimeout(resolve, 2500));
            
            // Persist the signed state locally for portal redirection logic
            localStorage.setItem(`onboarding_signed_${id}`, 'true');
            
            setIsSubmitting(false);
            setIsSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            console.error('Neural Sync Interrupted:', error);
            alert(language === 'es' ? 'Error al sincronizar datos. Por favor reintente.' : 'Sync failure. Please attempt submission again.');
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-emerald-900 flex items-center justify-center p-8 font-sans">
                <div className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-lg w-full text-center border-4 border-white/20 animate-in zoom-in-95 duration-500">
                    <div className="w-24 h-24 bg-emerald-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <CheckCircle className="text-emerald-600" size={48} />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase">
                        {language === 'es' ? '¡Registro Completado!' : 'Onboarding Complete!'}
                    </h2>
                    <p className="text-slate-500 mb-10 font-medium leading-relaxed">
                        {language === 'es' 
                            ? 'Gracias por completar su registro. Hemos enviado una copia del acuerdo de políticas a su email. Nuestro equipo de HR revisará su información pronto.'
                            : 'Thank you for completing your onboarding. We have sent a copy of the policy agreement to your email. Our HR team will review your information shortly.'}
                    </p>
                    <div className="bg-slate-50 p-6 rounded-[2rem] text-left space-y-3 mb-10 border border-slate-100 shadow-inner">
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400 uppercase tracking-widest">{t('onboarding.policies.full_name')}</span>
                            <span className="text-slate-900">{signatureData.fullName}</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400 uppercase tracking-widest">NIE/NIF</span>
                            <span className="text-slate-900 font-mono">{signatureData.nieNif}</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400 uppercase tracking-widest">{t('onboarding.policies.accepted')}</span>
                            <span className="text-emerald-600">{acceptedPolicies.size} / {COMPANY_POLICIES.length}</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400 uppercase tracking-widest">{t('onboarding.policies.date_time')}</span>
                            <span className="text-slate-900">{new Date().toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB')}</span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <button 
                            onClick={() => navigate('/auth')}
                            className="block w-full text-center bg-emerald-600 text-white px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 active:scale-95"
                        >
                            {language === 'es' ? 'Ir al Portal del Empleado' : 'Go to Staff Portal'}
                        </button>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {language === 'es' 
                                ? 'Copia almacenada en expediente de personal.'
                                : 'A copy has been stored in your personnel file.'}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const stepItems = [
        { s: 1, label: t('admission.step.identity'), icon: User },
        { s: 2, label: t('staff.tab.employment'), icon: Briefcase },
        { s: 3, label: t('schedule.live_roster'), icon: Clock },
        { s: 4, label: t('staff.emergency_contact'), icon: Phone },
        { s: 5, label: t('nav.app.name') === 'Angels Nursing Care' ? 'Health' : 'Salud', icon: Shirt },
        { s: 6, label: t('nav.documents'), icon: FileText },
        { s: 7, label: t('onboarding.policies.title'), icon: Scale },
    ];

    const inputClasses = "w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all font-semibold text-slate-800";
    const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1";

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-6 font-sans">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                        <ShieldCheck size={12} /> {language === 'es' ? 'Alta de Personal Segura' : 'Secure Staff Onboarding'}
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Angels Nursing Care</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                        Personnel Roster Ingress • <span className="text-red-600">{staffName || 'New Professional'}</span>
                    </p>
                </div>

                <div className="flex justify-between mb-12 px-2 relative overflow-x-auto pb-4 no-scrollbar">
                    <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-200 -z-10"></div>
                    {stepItems.map((item) => (
                        <div key={item.s} className={`flex flex-col items-center min-w-[100px] ${step === item.s ? 'text-red-600' : step > item.s ? 'text-emerald-600' : 'text-slate-300'}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 border-2 transition-all bg-white shadow-sm ${
                                step === item.s ? 'border-red-600 scale-110 shadow-red-100' : 
                                step > item.s ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'
                            }`}>
                                {step > item.s ? <Check size={20} strokeWidth={3} /> : <item.icon size={18} />}
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-center whitespace-nowrap">{item.label}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden relative">
                    <div className="h-1.5 bg-slate-100">
                        <div className="h-full bg-red-600 transition-all duration-1000 ease-out" style={{ width: `${(step / 7) * 100}%` }}></div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {step === 1 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.personal').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.personal').split(':')[0]}</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>{t('clients.form.first_name')}</label><input type="text" required className={inputClasses} value={formData.firstName} onChange={e => handleInputChange('firstName', e.target.value)} /></div>
                                    <div><label className={labelClasses}>{t('clients.form.last_name')}</label><input type="text" required className={inputClasses} value={formData.lastName} onChange={e => handleInputChange('lastName', e.target.value)} /></div>
                                    <div><label className={labelClasses}>{t('staff.role')}</label><select className={inputClasses} value={formData.role} onChange={e => handleInputChange('role', e.target.value)}><option value="Care Assistant">Care Assistant</option><option value="Senior Carer">Senior Carer</option><option value="Registered Nurse">Registered Nurse</option><option value="Lead Nurse">Lead Nurse</option></select></div>
                                    <div><label className={labelClasses}>{t('landing.contact.form.phone')}</label><input type="tel" required className={inputClasses} value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} /></div>
                                    <div className="md:col-span-2"><label className={labelClasses}>{t('landing.contact.form.email')}</label><input type="email" required className={inputClasses} value={formData.email} onChange={e => handleInputChange('email', e.target.value)} /></div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>{t('common.id_number')}</label><input type="text" required className={`${inputClasses} font-mono uppercase`} placeholder="X1234567A" value={formData.nif} onChange={e => handleInputChange('nif', e.target.value.toUpperCase())} /></div>
                                    <div><label className={labelClasses}>{t('clients.form.dob')}</label><input type="date" className={inputClasses} value={formData.dob} onChange={e => handleInputChange('dob', e.target.value)} /></div>
                                </div>
                                <div><label className={labelClasses}>{t('common.address')}</label><input type="text" required className={inputClasses} value={formData.address} onChange={e => handleInputChange('address', e.target.value)} placeholder="Full address in Spain..." /></div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.employment').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.employment').split(':')[0]}</p></div>
                                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex gap-4">
                                    <ShieldCheck size={28} className="text-blue-600 shrink-0 mt-1" />
                                    <div>
                                        <p className="text-sm font-bold text-blue-900">{language === 'es' ? 'Requisito de Seguridad Social' : 'Spanish Social Security Requirement'}</p>
                                        <p className="text-xs text-blue-700 mt-1 leading-relaxed">{language === 'es' ? 'Su número de seguridad social es obligatorio para activar su contrato y nómina.' : 'Your Social Security Number is required to activate your contract and payroll processing.'}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>Social Security Number</label><input type="text" required className={`${inputClasses} font-mono`} placeholder="29/1234567890" value={formData.socialSecurityNumber} onChange={e => handleInputChange('socialSecurityNumber', e.target.value)} /></div>
                                    <div><label className={labelClasses}>{t('staff.region')}</label><select className={inputClasses} value={formData.region} onChange={e => handleInputChange('region', e.target.value as Region)}>{STAFF_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
                                </div>
                                <div className="pt-8 border-t border-slate-100">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2"><CreditCard size={14} className="text-emerald-500" /> Payroll Bank Records</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div><label className={labelClasses}>Bank Name</label><input type="text" className={inputClasses} value={formData.bankDetails?.bankName} onChange={e => handleInputChange('bankDetails.bankName', e.target.value)} placeholder="e.g. CaixaBank" /></div>
                                        <div><label className={labelClasses}>Account Holder</label><input type="text" className={inputClasses} value={formData.bankDetails?.accountHolder} onChange={e => handleInputChange('bankDetails.accountHolder', e.target.value)} /></div>
                                        <div className="col-span-2"><label className={labelClasses}>IBAN</label><input type="text" required className={`${inputClasses} font-mono`} placeholder="ES91 0000 0000 0000 0000 0000" value={formData.bankDetails?.iban} onChange={e => handleInputChange('bankDetails.iban', e.target.value)} /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.rota').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.rota').split(':')[0]}</p></div>
                                <div className="space-y-3">
                                    {availability.map((slot, index) => (
                                        <div key={index} className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${slot.isAvailable ? 'bg-white border-red-100 shadow-md' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                                            <div className="flex items-center gap-4">
                                                <input type="checkbox" checked={slot.isAvailable} onChange={(e) => handleAvailabilityChange(index, 'isAvailable', e.target.checked)} className="w-6 h-6 text-red-600 rounded-lg focus:ring-red-500" />
                                                <span className={`font-black text-xs uppercase tracking-widest w-24 ${slot.isAvailable ? 'text-slate-900' : 'text-slate-400'}`}>{t(`common.${slot.day.toLowerCase()}`) || slot.day}</span>
                                            </div>
                                            {slot.isAvailable ? (
                                                <div className="flex items-center gap-4">
                                                    <input type="time" className="bg-slate-50 border rounded-lg px-3 py-1.5 text-xs font-black font-mono" value={slot.startTime} onChange={(e) => handleAvailabilityChange(index, 'startTime', e.target.value)} />
                                                    <span className="text-slate-300">—</span>
                                                    <input type="time" className="bg-slate-50 border rounded-lg px-3 py-1.5 text-xs font-black font-mono" value={slot.endTime} onChange={(e) => handleAvailabilityChange(index, 'endTime', e.target.value)} />
                                                </div>
                                            ) : (<span className="text-[10px] font-black uppercase text-slate-300 tracking-widest mr-4">{language === 'es' ? 'No Disponible' : 'Unavailable'}</span>)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.emergency').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.emergency').split(':')[0]}</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div><label className={labelClasses}>{language === 'es' ? 'Nombre de Contacto' : 'Primary Contact Name'}</label><input type="text" required className={inputClasses} value={formData.emergencyContact?.name} onChange={e => handleInputChange('emergencyContact.name', e.target.value)} /></div>
                                    <div><label className={labelClasses}>{language === 'es' ? 'Parentesco' : 'Relationship'}</label><input type="text" required className={inputClasses} value={formData.emergencyContact?.relationship} onChange={e => handleInputChange('emergencyContact.relationship', e.target.value)} /></div>
                                    <div className="md:col-span-2"><label className={labelClasses}>{language === 'es' ? 'Teléfono Directo' : 'Direct Emergency Phone'}</label><input type="tel" required className={`${inputClasses} text-lg`} value={formData.emergencyContact?.phone} onChange={e => handleInputChange('emergencyContact.phone', e.target.value)} /></div>
                                </div>
                            </div>
                        )}

                        {step === 5 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.health').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.health').split(':')[0]}</p></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                    <div>
                                        <label className={labelClasses}>{language === 'es' ? 'Talla de Uniforme (Casaca)' : 'Uniform Size (Official Tunic)'}</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {['XS','S','M','L','XL','XXL'].map(size => (
                                                <button key={size} type="button" onClick={() => handleInputChange('uniformSize', size)} className={`py-4 rounded-xl font-black text-xs border transition-all ${formData.uniformSize === size ? 'bg-red-600 text-white border-red-600 shadow-lg scale-105' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}>{size}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className={labelClasses}>{language === 'es' ? 'Libro de Vacunación' : 'Clinical Vaccination Ledger'}</label>
                                        {['covid', 'flu', 'hepB'].map((vac) => (
                                            <label key={vac} className="flex items-center p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-white hover:border-red-200 transition-all cursor-pointer group shadow-sm">
                                                <input type="checkbox" className="w-6 h-6 text-red-600 rounded-lg focus:ring-red-500 border-slate-300" checked={(formData.vaccinations as any)?.[vac]} onChange={e => handleInputChange(`vaccinations.${vac}`, e.target.checked)} />
                                                <span className="ml-4 text-xs font-bold text-slate-700 uppercase tracking-wide group-hover:text-red-600">
                                                    {vac === 'covid' ? 'COVID-19 Full Cycle' : vac === 'flu' ? 'Seasonal Influenza' : 'Hepatitis B'}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 6 && (
                            <div className="p-10 md:p-16 space-y-10 animate-in fade-in slide-in-from-right-4">
                                <div className="border-b pb-6"><h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{t('onboarding.phase.compliance').split(':')[1]}</h2><p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.phase.compliance').split(':')[0]}</p></div>
                                <div className="grid grid-cols-1 gap-4">
                                    {['ID / Passport', 'NIE/TIE Scan', 'Social Security Proof', 'Criminal Record Check', 'Qualifications'].map((docType) => {
                                        const isUploaded = uploadedDocs.has(docType);
                                        const fileInfo = uploadedFiles[docType];
                                        return (
                                            <div key={docType} className={`flex items-center justify-between p-6 rounded-3xl border-2 transition-all ${isUploaded ? 'border-emerald-200 bg-emerald-50/50' : 'border-dashed border-slate-300 bg-slate-50 hover:bg-white hover:border-red-200'}`}>
                                                <div className="flex items-center">
                                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-6 shadow-sm ${isUploaded ? 'bg-emerald-500 text-white' : 'bg-white text-slate-300 border'}`}>
                                                        {isUploaded ? <Check size={24} strokeWidth={3} /> : <FileText size={24} />}
                                                    </div>
                                                    <div>
                                                        <h4 className={`font-black text-sm uppercase tracking-tight ${isUploaded ? 'text-emerald-900' : 'text-slate-700'}`}>{docType}</h4>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                            {isUploaded && fileInfo ? `${fileInfo.name} (${(fileInfo.size / 1024).toFixed(0)}KB)` : isUploaded ? 'Dossier Loaded' : 'Action Required'}
                                                        </p>
                                                    </div>
                                                </div>
                                                {isUploaded ? (
                                                    <span className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white text-emerald-600 shadow-sm">{t('common.done')}</span>
                                                ) : (
                                                    <label className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white hover:bg-red-600 transition-all cursor-pointer flex items-center gap-2">
                                                        <Upload size={14} /> {language === 'es' ? 'Seleccionar' : 'Select File'}
                                                        <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) handleFileUpload(docType, file);
                                                        }} />
                                                    </label>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {step === 7 && (
                            <div className="p-10 md:p-16 space-y-12 animate-in fade-in slide-in-from-right-4">
                                <div className="flex justify-between items-start border-b pb-6">
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                                            {t('onboarding.policies.title')}
                                        </h2>
                                        <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">{t('onboarding.policies.subtitle')}</p>
                                    </div>
                                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border">
                                        <button type="button" onClick={() => setLanguage('en')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>EN</button>
                                        <button type="button" onClick={() => setLanguage('es')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all ${language === 'es' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>ES</button>
                                    </div>
                                </div>

                                <div className="bg-red-50 p-6 rounded-[2rem] border border-red-100 flex items-start gap-4">
                                    <ShieldCheck className="text-red-600 shrink-0 mt-0.5" size={24} />
                                    <p className="text-sm font-bold text-red-900 leading-relaxed uppercase tracking-wide">
                                        {t('onboarding.policies.accept_all_required')}
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {COMPANY_POLICIES.map((policy, index) => {
                                        const isExpanded = expandedPolicies.has(policy.id);
                                        const isAccepted = acceptedPolicies.has(policy.id);
                                        return (
                                            <div key={policy.id} className={`border-2 rounded-[2rem] overflow-hidden transition-all ${isAccepted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 bg-white'}`}>
                                                <button
                                                    type="button"
                                                    onClick={() => togglePolicyExpanded(policy.id)}
                                                    className="w-full p-6 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                                                >
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shadow-sm ${isAccepted ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 border'}`}>
                                                            {isAccepted ? <Check size={20} strokeWidth={3} /> : index + 1}
                                                        </div>
                                                        <div>
                                                            <h3 className="font-black text-slate-800 uppercase tracking-tight text-sm">
                                                                {language === 'es' ? policy.titleES : policy.titleEN}
                                                            </h3>
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                                                {policy.isRequired ? t('onboarding.policies.required') : t('onboarding.policies.optional')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        {isAccepted && <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t('onboarding.policies.accepted')}</span>}
                                                        {isExpanded ? <ChevronUp className="text-slate-300" size={24} /> : <ChevronDown className="text-slate-300" size={24} />}
                                                    </div>
                                                </button>
                                                
                                                {isExpanded && (
                                                    <div className="px-8 pb-8 space-y-6 animate-in slide-in-from-top-4 duration-300">
                                                        <div className="bg-slate-900 p-8 rounded-[2rem] border border-white/5 max-h-72 overflow-y-auto custom-scrollbar shadow-2xl">
                                                            <pre className="whitespace-pre-wrap text-sm text-slate-300 font-sans leading-relaxed font-medium">
                                                                {language === 'es' ? policy.contentES : policy.contentEN}
                                                            </pre>
                                                        </div>
                                                        <label className="flex items-center gap-4 p-5 bg-white border-2 border-slate-200 rounded-[1.5rem] cursor-pointer hover:border-red-500 transition-all group shadow-sm">
                                                            <input
                                                                type="checkbox"
                                                                checked={isAccepted}
                                                                onChange={() => togglePolicyAccepted(policy.id)}
                                                                className="w-7 h-7 text-red-600 rounded-lg focus:ring-red-500 border-slate-300"
                                                            />
                                                            <span className="text-xs font-black text-slate-700 uppercase tracking-widest group-hover:text-red-600">
                                                                {t('onboarding.policies.read_accept')}: {language === 'es' ? policy.titleES : policy.titleEN}
                                                            </span>
                                                        </label>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="bg-slate-950 text-white p-10 md:p-12 rounded-[3.5rem] space-y-8 shadow-[0_40px_100px_-20px_rgba(15,23,42,0.4)] relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12 scale-150"><FileSignature size={120} /></div>
                                    <div className="relative flex items-center gap-4">
                                        <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg"><FileSignature size={24} className="text-white" /></div>
                                        <h3 className="text-2xl font-black uppercase tracking-tighter">
                                            {t('onboarding.policies.digital_signature')}
                                        </h3>
                                    </div>
                                    
                                    <p className="text-slate-400 text-sm font-medium leading-relaxed relative max-w-2xl">
                                        {t('onboarding.policies.signature_declaration')}
                                    </p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                                        <div className="space-y-1">
                                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                                                {t('onboarding.policies.full_name')}
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={signatureData.fullName}
                                                onChange={e => setSignatureData({...signatureData, fullName: e.target.value})}
                                                className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:bg-white/10 focus:border-red-500 outline-none transition-all font-bold text-lg"
                                                placeholder={formData.firstName + ' ' + formData.lastName}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                                                NIE / NIF Identity
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={signatureData.nieNif}
                                                onChange={e => setSignatureData({...signatureData, nieNif: e.target.value.toUpperCase()})}
                                                className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:bg-white/10 focus:border-red-500 outline-none transition-all font-mono font-black text-lg tracking-[0.2em]"
                                                placeholder="X1234567A"
                                            />
                                        </div>
                                    </div>

                                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-3 relative">
                                        <div className="flex justify-between text-[10px] font-black uppercase">
                                            <span className="text-slate-500">{t('onboarding.policies.date_time')}</span>
                                            <span className="text-red-400 font-mono tracking-widest">{new Date().toLocaleString(language === 'es' ? 'es-ES' : 'en-GB')}</span>
                                        </div>
                                        <div className="flex justify-between text-[10px] font-black uppercase">
                                            <span className="text-slate-500">{t('onboarding.policies.document_version')}</span>
                                            <span className="text-slate-400 font-mono tracking-widest">v2025.01-LIVE</span>
                                        </div>
                                    </div>

                                    <label className="flex items-start gap-5 p-6 bg-red-600/10 border border-red-500/20 rounded-[2rem] cursor-pointer hover:bg-red-600/20 transition-all group relative">
                                        <input
                                            type="checkbox"
                                            checked={signatureData.agreedToAll}
                                            onChange={e => setSignatureData({...signatureData, agreedToAll: e.target.checked})}
                                            className="w-7 h-7 mt-1 text-red-600 rounded-lg focus:ring-red-500 border-white/20 bg-transparent"
                                        />
                                        <span className="text-xs font-bold text-slate-200 leading-relaxed uppercase tracking-wide group-hover:text-white transition-colors">
                                            {t('onboarding.policies.final_confirmation')}
                                        </span>
                                    </label>
                                </div>

                                {!allPoliciesAccepted && (
                                    <div className="bg-amber-50 p-6 rounded-[2rem] border-2 border-amber-200 flex items-center gap-4 animate-in shake">
                                        <AlertTriangle className="text-amber-600 shrink-0" size={28} />
                                        <p className="text-xs font-black text-amber-900 uppercase tracking-widest">
                                            {t('onboarding.policies.accept_all_required')} ({COMPANY_POLICIES.filter(p => p.isRequired).length - acceptedPolicies.size} {t('onboarding.policies.policies_remaining')})
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="px-10 md:px-16 py-10 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                            {step > 1 ? (
                                <button type="button" onClick={prevStep} className="flex items-center text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-900 transition-colors">
                                    <ChevronLeft size={20} className="mr-2" /> {t('common.back')}
                                </button>
                            ) : (<div></div>)}

                            {step < 7 ? (
                                <button type="button" onClick={nextStep} className="bg-red-600 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center shadow-2xl hover:bg-slate-950 transition-all group active:scale-95">
                                    {step === 6 ? (language === 'es' ? 'Revisión Final y Políticas' : 'Final Review & Policies') : t('common.next')} <ArrowRight size={18} className="ml-3 group-hover:translate-x-1 transition-transform" />
                                </button>
                            ) : (
                                <button 
                                    type="submit" 
                                    disabled={!canSign || isSubmitting}
                                    className={`px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center shadow-2xl transition-all active:scale-95 ${
                                        canSign && !isSubmitting
                                            ? 'bg-emerald-600 text-white hover:bg-slate-950 shadow-emerald-200' 
                                            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={18} className="mr-3 animate-spin" /> {language === 'es' ? 'Sincronización Neural...' : 'Neural Sync Active...'}
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} className="mr-3" /> {t('onboarding.policies.sign_complete')}
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="text-center mt-12 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] opacity-50">© 2025 Angels Nursing Care Spain • Regional HR Infrastructure</div>
            </div>
        </div>
    );
};

export default StaffOnboarding;