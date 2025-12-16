import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    Users, ChevronRight, Navigation, MapPin, Calendar, Activity, 
    ShieldAlert, Stethoscope, AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { Region } from '../types';

const PublicAppointmentRequest: React.FC = () => {
    const { t } = useLanguage();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [assignedNurse, setAssignedNurse] = useState<{name: string, region: string} | null>(null);
    
    // Form State
    const [bookingFor, setBookingFor] = useState<'Self' | 'Family'>('Family');
    const [formData, setFormData] = useState({
        requesterName: '',
        requesterPhone: '',
        requesterEmail: '',
        requesterRelation: 'Child',
        patientFirstName: '',
        patientLastName: '',
        patientDob: '',
        patientGender: 'Female',
        patientNationality: '',
        patientNie: '', 
        address: '',
        city: '',
        region: 'Costa del Sol' as Region,
        postalCode: '',
        mapCoordinates: null as {x: number, y: number} | null,
        serviceType: 'Personal Care', 
        mobilityLevel: 'Independent', 
        specificNeeds: [] as string[], 
        urgency: 'As soon as possible',
        notes: ''
    });

    const [isMapOpen, setIsMapOpen] = useState(false);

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
        const payload = {
            firstName: formData.patientFirstName,
            lastName: formData.patientLastName,
            email: bookingFor === 'Self' ? formData.requesterEmail : '',
            phone: bookingFor === 'Self' ? formData.requesterPhone : '',
            region: formData.region,
            city: formData.city,
            address: formData.address,
            postalCode: formData.postalCode,
            mobility: formData.mobilityLevel,
            needs: formData.specificNeeds,
            notes: formData.notes,
            requester: bookingFor === 'Family' ? `${formData.requesterName} (${formData.requesterRelation})` : 'Self',
        };

        try {
            const response = await api.appointment.create(payload);
            let nurseName = "Admin Queue";
            if (formData.region === 'Costa Blanca') nurseName = "Nicola Wakeman";
            if (formData.region === 'Costa Almeria') nurseName = "Kath Pope";
            if (formData.region === 'Costa del Sol') nurseName = "Debra Smith";

            if ((response as any).assigned) {
                setAssignedNurse({ name: nurseName, region: formData.region });
            }
            setIsSubmitted(true);
        } catch (error) {
            alert("Connection error. Please try again or call us.");
        }
    };

    const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setFormData({...formData, mapCoordinates: {x, y}});
        setTimeout(() => setIsMapOpen(false), 400);
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-emerald-100 animate-in zoom-in-95">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} className="text-emerald-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('public.success')}</h1>
                    <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                        {t('public.success_msg')}
                        <br/><br/>
                        <strong>{formData.patientFirstName} {formData.patientLastName}</strong>.
                        <br/><br/>
                        {assignedNurse ? (
                            <>Lead Nurse {assignedNurse.name} ({assignedNurse.region}) has been notified.</>
                        ) : (
                            <>Our Clinical Director will call <strong>{formData.requesterName}</strong> within 24 hours.</>
                        )}
                    </p>
                    <Link to="/login" className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
                        {t('public.back_home')}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans">
            <div className="max-w-3xl mx-auto">
                <Link to="/login" className="inline-flex items-center text-slate-500 hover:text-slate-800 mb-8 transition-colors text-sm font-medium">
                    <ArrowLeft size={16} className="mr-1" /> {t('public.back_home')}
                </Link>
                
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-red-600 text-white rounded-2xl shadow-lg shadow-red-900/20 mb-4">
                        <HeartHandshake size={28} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('public.book_assessment')}</h1>
                    <p className="text-slate-500 max-w-sm mx-auto">{t('public.intro')}</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-100 px-6 py-4">
                        <div className="flex justify-between items-center max-w-lg mx-auto">
                            {[
                                { num: 1, label: t('public.step.contact') },
                                { num: 2, label: t('public.step.patient') },
                                { num: 3, label: t('public.step.care') }
                            ].map((s) => (
                                <div key={s.num} className="flex items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${step >= s.num ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300 text-slate-400'}`}>
                                        {s.num}
                                    </div>
                                    <span className={`ml-2 text-xs font-bold uppercase hidden sm:block ${step >= s.num ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</span>
                                    {s.num < 3 && <div className="w-8 h-0.5 bg-slate-200 mx-2 hidden sm:block"></div>}
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
                        {step === 1 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div className="text-center mb-6">
                                    <h2 className="text-xl font-bold text-slate-800">{t('public.booking_for')}</h2>
                                </div>
                                <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto mb-8">
                                    <button type="button" onClick={() => setBookingFor('Family')} className={`p-5 rounded-xl border-2 text-center transition-all ${bookingFor === 'Family' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}>
                                        <Users className="mx-auto mb-2" size={28} />
                                        <div className="font-bold text-sm">{t('public.family')}</div>
                                    </button>
                                    <button type="button" onClick={() => setBookingFor('Self')} className={`p-5 rounded-xl border-2 text-center transition-all ${bookingFor === 'Self' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}>
                                        <User className="mx-auto mb-2" size={28} />
                                        <div className="font-bold text-sm">{t('public.myself')}</div>
                                    </button>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label><input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} /></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1">Phone</label><input type="tel" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} /></div>
                                        <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-700 mb-1">Email</label><input type="email" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.requesterEmail} onChange={e => setFormData({...formData, requesterEmail: e.target.value})} /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="block text-xs font-bold text-slate-700 mb-1">First Name</label><input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} /></div>
                                    <div><label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label><input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.patientLastName} onChange={e => setFormData({...formData, patientLastName: e.target.value})} /></div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label><input type="date" required className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm" value={formData.patientDob} onChange={e => setFormData({...formData, patientDob: e.target.value})} /></div>
                                    <div><label className="block text-xs font-bold text-slate-700 mb-1">Gender</label><select className="w-full px-4 py-3 rounded-xl border border-slate-300 outline-none text-sm bg-white" value={formData.patientGender} onChange={e => setFormData({...formData, patientGender: e.target.value})}><option>Female</option><option>Male</option></select></div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><MapPin size={16} className="mr-2 text-red-500"/> Location</h3>
                                    <div className="space-y-3">
                                        <input type="text" required placeholder="Address" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input type="text" required placeholder="City" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                                            <select className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none bg-white" value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as Region})}><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option></select>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><Stethoscope size={16} className="mr-2 text-blue-500"/> Needs</h3>
                                    <div className="mb-4">
                                        <label className="block text-xs font-bold text-slate-500 mb-2">Specific Needs</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['Personal Care', 'Medication Help', 'Dementia Care', 'Incontinence', 'Post-Op', 'Night Care'].map(need => (
                                                <button key={need} type="button" onClick={() => handleSpecificNeedToggle(need)} className={`py-2 px-3 text-xs font-medium rounded-lg text-left border transition-all flex items-center justify-between ${formData.specificNeeds.includes(need) ? 'bg-red-50 border-red-200 text-red-800' : 'bg-white border-slate-200 text-slate-600'}`}>{need}{formData.specificNeeds.includes(need) && <CheckCircle size={12} className="text-red-600"/>}</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between pt-6 border-t border-slate-100">
                            {step > 1 ? (<button type="button" onClick={() => setStep(step - 1)} className="flex items-center text-slate-500 font-bold hover:text-slate-800 px-4 py-2"><ArrowLeft size={16} className="mr-1" /> {t('common.back')}</button>) : (<div></div>)}
                            {step < 3 ? (<button type="button" onClick={() => { if(formData.requesterName) setStep(step + 1); }} disabled={!formData.requesterName} className="bg-slate-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-colors flex items-center disabled:opacity-50">{t('common.next')} <ChevronRight size={16} className="ml-2" /></button>) : (<button type="submit" className="bg-red-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-red-700 transition-colors shadow-lg flex items-center">{t('common.submit')} <CheckCircle size={18} className="ml-2" /></button>)}
                        </div>
                    </form>
                </div>
                <p className="text-center text-xs text-slate-400 mt-8">Securely transmitted using 256-bit encryption. GDPR Compliant.</p>
            </div>
        </div>
    );
};

export default PublicAppointmentRequest;