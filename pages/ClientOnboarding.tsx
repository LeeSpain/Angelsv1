
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle, User, MapPin, Activity, FileSignature, 
    ArrowRight, ChevronLeft, Save, AlertCircle, CreditCard, Stethoscope, Phone
} from 'lucide-react';
import { mockClients } from '../services/mockData';
import { Client } from '../types';

const ClientOnboarding: React.FC = () => {
    const { id } = useParams<{ id: string }>(); // In real app, this is a secure token
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    
    // State for the form
    const [formData, setFormData] = useState<Partial<Client> & { medicationsList?: string, billingPreference?: string }>({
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
        medicationsList: '', // Temp field to parse later
        gpName: '',
        gpClinic: '',
        gpPhone: '',
        dnrStatus: false,
        billingPreference: 'Private'
    });

    // Load initial data (Name/Email) from the invitation source
    const [clientName, setClientName] = useState('');

    useEffect(() => {
        // Simulation: Find the client based on the ID passed in URL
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Simulation: Update the global mock object
        const clientIndex = mockClients.findIndex(c => c.id === id);
        if (clientIndex !== -1) {
            // Parse medications list into object structure if needed, for now storing as primary condition note or separate array
            const medsArray = formData.medicationsList?.split('\n').filter(m => m.trim() !== '').map(m => ({
                name: m, dosage: 'As directed', frequency: 'Daily', active: true
            })) || [];

            mockClients[clientIndex] = {
                ...mockClients[clientIndex],
                ...formData as Client,
                billingType: formData.billingPreference as any,
                medications: medsArray,
                status: 'Active', // Auto-activate or set to 'Review'
            };
        }

        setIsSubmitted(true);
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-emerald-100">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} className="text-emerald-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h1>
                    <p className="text-slate-600 mb-6">
                        Your information has been securely received. The care team at Angels Nursing has been notified and will review your file shortly.
                    </p>
                    <button className="text-sm text-emerald-600 font-bold hover:underline">
                        Download a copy of your submission
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-red-700 mb-2">Angels Nursing Care</h1>
                    <p className="text-slate-500">Client Intake Form for <span className="font-bold text-slate-800">{clientName}</span></p>
                </div>

                {/* Progress Steps */}
                <div className="flex justify-between mb-8 px-4">
                    {[
                        { s: 1, label: 'Personal', icon: User },
                        { s: 2, label: 'Address', icon: MapPin },
                        { s: 3, label: 'Medical', icon: Activity },
                        { s: 4, label: 'Consent', icon: FileSignature },
                    ].map((item, idx) => (
                        <div key={item.s} className={`flex flex-col items-center ${step === item.s ? 'text-red-600' : step > item.s ? 'text-emerald-600' : 'text-slate-300'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 border-2 transition-all ${
                                step === item.s ? 'border-red-600 bg-white' : 
                                step > item.s ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white'
                            }`}>
                                <item.icon size={18} />
                            </div>
                            <span className="text-xs font-bold hidden sm:block">{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    <form onSubmit={handleSubmit}>
                        
                        {/* STEP 1: PERSONAL */}
                        {step === 1 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Personal Information</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Date of Birth</label>
                                        <input type="date" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                            value={formData.dob} onChange={e => handleInputChange('dob', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Gender</label>
                                        <select className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none bg-white"
                                            value={formData.gender} onChange={e => handleInputChange('gender', e.target.value)}>
                                            <option value="Female">Female</option>
                                            <option value="Male">Male</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Nationality</label>
                                        <input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                            value={formData.nationality} onChange={e => handleInputChange('nationality', e.target.value)} placeholder="e.g. British" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">NIE / DNI / Passport</label>
                                        <input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                            value={formData.nie} onChange={e => handleInputChange('nie', e.target.value)} />
                                    </div>
                                </div>
                                
                                <div className="pt-4 border-t border-slate-100">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3">Direct Contact Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Client Phone</label>
                                            <input type="tel" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                                value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} placeholder="+34..." />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-700 mb-1">Client Email</label>
                                            <input type="email" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                                value={formData.email} onChange={e => handleInputChange('email', e.target.value)} placeholder="name@example.com" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: ADDRESS */}
                        {step === 2 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Location & Access</h2>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Full Address</label>
                                    <input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                        value={formData.address} onChange={e => handleInputChange('address', e.target.value)} placeholder="Street, Urbanization, House No." />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">City</label>
                                        <input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                            value={formData.city} onChange={e => handleInputChange('city', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Postal Code</label>
                                        <input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                            value={formData.postalCode} onChange={e => handleInputChange('postalCode', e.target.value)} />
                                    </div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-blue-900 mb-1">Key Safe Code</label>
                                            <input type="text" className="w-full p-3 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none" 
                                                value={formData.keySafeCode} onChange={e => handleInputChange('keySafeCode', e.target.value)} placeholder="e.g. 1234" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-blue-900 mb-1">Gate / Alarm Code</label>
                                            <input type="text" className="w-full p-3 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none" 
                                                value={formData.accessInstructions} onChange={e => handleInputChange('accessInstructions', e.target.value)} placeholder="Optional" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: MEDICAL */}
                        {step === 3 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Medical Profile</h2>
                                
                                {/* GP Details */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center"><Stethoscope size={16} className="mr-2 text-red-500"/> GP / Doctor Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Doctor Name</label>
                                            <input type="text" className="w-full p-2 rounded border border-slate-300 text-sm" value={formData.gpName} onChange={e => handleInputChange('gpName', e.target.value)} placeholder="Dr. Name" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Clinic/Hospital</label>
                                            <input type="text" className="w-full p-2 rounded border border-slate-300 text-sm" value={formData.gpClinic} onChange={e => handleInputChange('gpClinic', e.target.value)} placeholder="Clinic" />
                                        </div>
                                        <div className="md:col-span-3">
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Doctor Phone</label>
                                            <input type="tel" className="w-full p-2 rounded border border-slate-300 text-sm" value={formData.gpPhone} onChange={e => handleInputChange('gpPhone', e.target.value)} placeholder="+34..." />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Primary Condition / Reason for Care</label>
                                    <textarea rows={2} className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                        value={formData.primaryCondition} onChange={e => handleInputChange('primaryCondition', e.target.value)} placeholder="Briefly describe the main reason you need assistance..." />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Current Medications</label>
                                    <textarea rows={3} className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                        value={formData.medicationsList} onChange={e => handleInputChange('medicationsList', e.target.value)} placeholder="List current medications and dosages..." />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Allergies</label>
                                    <input type="text" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" 
                                        placeholder="List any drug or food allergies (comma separated)"
                                        onBlur={e => handleInputChange('allergies', e.target.value.split(','))} 
                                    />
                                </div>
                                <div className="flex items-center p-4 border border-red-200 bg-red-50 rounded-lg">
                                    <input type="checkbox" id="dnr" className="w-5 h-5 text-red-600 focus:ring-red-500" 
                                        checked={formData.dnrStatus} onChange={e => handleInputChange('dnrStatus', e.target.checked)} />
                                    <label htmlFor="dnr" className="ml-3 text-sm font-bold text-red-900">
                                        I have a Do Not Resuscitate (DNR) order in place.
                                    </label>
                                </div>
                            </div>
                        )}

                         {/* STEP 4: CONSENT & BILLING */}
                         {step === 4 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Agreements & Consent</h2>
                                
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><CreditCard size={16} className="mr-2 text-emerald-600"/> Billing Preference</h3>
                                    <div className="flex gap-4">
                                        <label className="flex items-center cursor-pointer">
                                            <input type="radio" name="billing" value="Private" checked={formData.billingPreference === 'Private'} onChange={e => handleInputChange('billingPreference', e.target.value)} className="w-4 h-4 text-emerald-600" />
                                            <span className="ml-2 text-sm text-slate-700">Private Pay</span>
                                        </label>
                                        <label className="flex items-center cursor-pointer">
                                            <input type="radio" name="billing" value="Insurance" checked={formData.billingPreference === 'Insurance'} onChange={e => handleInputChange('billingPreference', e.target.value)} className="w-4 h-4 text-emerald-600" />
                                            <span className="ml-2 text-sm text-slate-700">Insurance</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-start">
                                        <input type="checkbox" required className="mt-1 w-5 h-5 text-red-600 focus:ring-red-500 border-gray-300 rounded" />
                                        <label className="ml-3 text-sm text-slate-700">
                                            I consent to Angels Nursing Care storing my personal and medical data in compliance with GDPR and Spanish Data Protection Laws.
                                        </label>
                                    </div>
                                    <div className="flex items-start">
                                        <input type="checkbox" required className="mt-1 w-5 h-5 text-red-600 focus:ring-red-500 border-gray-300 rounded" />
                                        <label className="ml-3 text-sm text-slate-700">
                                            I consent to care staff visiting my property and providing the agreed services.
                                        </label>
                                    </div>
                                    <div className="flex items-start">
                                        <input type="checkbox" required className="mt-1 w-5 h-5 text-red-600 focus:ring-red-500 border-gray-300 rounded" />
                                        <label className="ml-3 text-sm text-slate-700">
                                            I confirm that the information provided is accurate to the best of my knowledge.
                                        </label>
                                    </div>
                                </div>

                                <div className="mt-6 p-4 bg-slate-100 rounded-lg text-center">
                                    <p className="text-xs text-slate-500">By clicking Submit, you agree to our Terms of Service.</p>
                                </div>
                            </div>
                        )}

                        {/* FOOTER NAVIGATION */}
                        <div className="px-8 py-6 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                            {step > 1 ? (
                                <button type="button" onClick={() => setStep(step - 1)} className="flex items-center text-slate-600 font-bold hover:text-slate-900">
                                    <ChevronLeft size={20} className="mr-1" /> Back
                                </button>
                            ) : (
                                <div></div>
                            )}

                            {step < 4 ? (
                                <button type="button" onClick={() => setStep(step + 1)} className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-red-700 transition-all">
                                    Next Step <ArrowRight size={18} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-emerald-700 transition-all">
                                    <Save size={18} className="mr-2" /> Submit Profile
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="text-center mt-8 text-xs text-slate-400">
                    © 2025 Angels Nursing Care S.L. • Secure Form
                </div>
            </div>
        </div>
    );
};

export default ClientOnboarding;
