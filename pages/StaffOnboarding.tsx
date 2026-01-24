import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    CheckCircle, User, MapPin, Briefcase, FileText, 
    ArrowRight, ChevronLeft, Save, Upload, CreditCard, ShieldCheck, Shirt, Syringe, Phone, Clock, Check
} from 'lucide-react';
import { mockStaff } from '../services/mockData';
import { Staff, StaffDocument, StaffAvailability } from '../types';

const StaffOnboarding: React.FC = () => {
    const { id } = useParams<{ id: string }>(); 
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    
    // Initial data load state
    const [staffName, setStaffName] = useState('');
    
    // Form Data State
    const [formData, setFormData] = useState<Partial<Staff>>({
        firstName: '', lastName: '', phone: '', email: '', region: 'Costa del Sol', role: 'Care Assistant',
        nif: '', socialSecurityNumber: '', address: '', city: '',
        emergencyContact: { name: '', relationship: '', phone: '' },
        bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' },
        uniformSize: '',
        vaccinations: { covid: false, flu: false, hepB: false }
    });

    // Default Availability (Mon-Sun)
    const [availability, setAvailability] = useState<StaffAvailability[]>([
        { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
        { day: 'Saturday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
        { day: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
    ]);

    // Mock Document Upload State
    const [uploadedDocs, setUploadedDocs] = useState<Set<string>>(new Set());

    useEffect(() => {
        // Simulation: Find the pending staff member
        const existingStaff = mockStaff.find(s => s.id === id);
        if (existingStaff) {
            setStaffName(`${existingStaff.firstName} ${existingStaff.lastName}`);
            setFormData(prev => ({
                ...prev,
                firstName: existingStaff.firstName,
                lastName: existingStaff.lastName,
                email: existingStaff.email,
                role: existingStaff.role || 'Care Assistant',
                region: existingStaff.region,
            }));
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

    const handleAvailabilityChange = (index: number, field: keyof StaffAvailability, value: any) => {
        const newAvail = [...availability];
        newAvail[index] = { ...newAvail[index], [field]: value };
        setAvailability(newAvail);
    };

    const handleFileUpload = (category: string) => {
        // Simulate upload
        setUploadedDocs(prev => new Set(prev).add(category));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Simulation: Update Global Mock Data
        const staffIndex = mockStaff.findIndex(s => s.id === id);
        if (staffIndex !== -1) {
            // Convert uploaded docs to actual document objects
            const newDocs: StaffDocument[] = Array.from(uploadedDocs).map((item, idx) => {
                const cat = item as string;
                return {
                    id: `doc_new_${Date.now()}_${idx}`,
                    name: `${cat.replace(/ /g, '_')}_Scan.pdf`,
                    type: 'PDF',
                    date: new Date().toISOString().split('T')[0],
                    category: cat,
                    status: 'Pending Review',
                    visibility: 'Internal'
                };
            });

            mockStaff[staffIndex] = {
                ...mockStaff[staffIndex],
                ...formData as Staff,
                availability: availability,
                documents: [...mockStaff[staffIndex].documents, ...newDocs],
                status: 'Active', // Move from Pending to Active (or review)
                complianceStatus: 'Non-Compliant' // Will be re-calculated by system based on what was uploaded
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
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome to the Team!</h1>
                    <p className="text-slate-600 mb-6">
                        Your profile has been created and your documents submitted to HR. You can now log in to the Staff Portal using your email.
                    </p>
                    <a href="#/staff-portal" className="text-sm text-white bg-emerald-600 px-6 py-2 rounded-lg font-bold hover:bg-emerald-700">
                        Go to Staff Portal
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Angels Nursing Care</h1>
                    <p className="text-slate-500">Employee Onboarding • <span className="font-bold text-red-600">{staffName || 'New Staff Member'}</span></p>
                </div>

                {/* Progress Steps */}
                <div className="flex justify-between mb-8 px-8 relative overflow-x-auto pb-2 no-scrollbar">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 hidden md:block"></div>
                    {[
                        { s: 1, label: 'Personal', icon: User },
                        { s: 2, label: 'Employment', icon: Briefcase },
                        { s: 3, label: 'Availability', icon: Clock },
                        { s: 4, label: 'Emergency', icon: Phone },
                        { s: 5, label: 'Health', icon: Shirt },
                        { s: 6, label: 'Documents', icon: FileText },
                    ].map((item) => (
                        <div key={item.s} className={`flex flex-col items-center min-w-[80px] ${step === item.s ? 'text-red-600' : step > item.s ? 'text-emerald-600' : 'text-slate-400'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 border-2 transition-all bg-white ${
                                step === item.s ? 'border-red-600' : 
                                step > item.s ? 'border-emerald-600' : 'border-slate-200'
                            }`}>
                                {/* Fix: Added missing Check import from lucide-react above */}
                                {step > item.s ? <Check size={20} /> : <item.icon size={18} />}
                            </div>
                            <span className="text-xs font-bold bg-slate-50 px-2 rounded">{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    <form onSubmit={handleSubmit}>
                        
                        {/* STEP 1: PERSONAL DETAILS */}
                        {step === 1 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Personal Information</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">First Name</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.firstName} onChange={e => handleInputChange('firstName', e.target.value)} /></div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Last Name</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.lastName} onChange={e => handleInputChange('lastName', e.target.value)} /></div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Role / Position</label>
                                        <select className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none bg-white" value={formData.role} onChange={e => handleInputChange('role', e.target.value)}>
                                            <option value="Care Assistant">Care Assistant</option>
                                            <option value="Senior Carer">Senior Carer</option>
                                            <option value="Registered Nurse">Registered Nurse</option>
                                            <option value="Lead Nurse">Lead Nurse</option>
                                        </select>
                                    </div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Mobile Phone</label><input type="tel" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} /></div>
                                    <div className="md:col-span-2"><label className="block text-sm font-bold text-slate-700 mb-1">Personal Email</label><input type="email" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} /></div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">NIE / DNI / TIE</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" placeholder="X1234567Z" value={formData.nif} onChange={e => handleInputChange('nif', e.target.value)} /></div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Date of Birth</label><input type="date" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" /></div>
                                </div>
                                <div><label className="block text-sm font-bold text-slate-700 mb-1">Full Address (Spain)</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.address} onChange={e => handleInputChange('address', e.target.value)} /></div>
                            </div>
                        )}

                        {/* STEP 2: EMPLOYMENT & BANKING */}
                        {step === 2 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Employment & Banking</h2>
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start">
                                    <ShieldCheck size={20} className="text-blue-600 mr-2 mt-0.5" />
                                    <p className="text-sm text-blue-800">Your Social Security Number is required to process your contract and payroll in compliance with Spanish labor law.</p>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Social Security Number</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" placeholder="29/12345678" value={formData.socialSecurityNumber} onChange={e => handleInputChange('socialSecurityNumber', e.target.value)} /></div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Region</label><select className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.region} onChange={e => handleInputChange('region', e.target.value)}><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option></select></div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <h3 className="text-md font-bold text-slate-800 mb-4 flex items-center"><CreditCard size={18} className="mr-2 text-slate-500" /> Bank Details (For Payroll)</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div><label className="block text-sm font-bold text-slate-700 mb-1">Bank Name</label><input type="text" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.bankDetails?.bankName} onChange={e => handleInputChange('bankDetails.bankName', e.target.value)} /></div>
                                        <div><label className="block text-sm font-bold text-slate-700 mb-1">Account Holder Name</label><input type="text" className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.bankDetails?.accountHolder} onChange={e => handleInputChange('bankDetails.accountHolder', e.target.value)} /></div>
                                        <div className="col-span-2"><label className="block text-sm font-bold text-slate-700 mb-1">IBAN</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none font-mono" placeholder="ES91 0000 0000 0000 0000 0000" value={formData.bankDetails?.iban} onChange={e => handleInputChange('bankDetails.iban', e.target.value)} /></div>
                                        <div className="col-span-2"><label className="block text-sm font-bold text-slate-700 mb-1">SWIFT / BIC Code</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none font-mono" placeholder="ABCDESMMXXX" value={formData.bankDetails?.swift} onChange={e => handleInputChange('bankDetails.swift', e.target.value)} /></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: AVAILABILITY (NEW) */}
                        {step === 3 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Standard Availability</h2>
                                <p className="text-sm text-slate-500 mb-4">Set your general weekly availability. You can adjust specifics later in the app.</p>
                                <div className="space-y-2">
                                    {availability.map((slot, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="checkbox" 
                                                    checked={slot.isAvailable} 
                                                    onChange={(e) => handleAvailabilityChange(index, 'isAvailable', e.target.checked)}
                                                    className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
                                                />
                                                <span className={`font-bold text-sm w-24 ${slot.isAvailable ? 'text-slate-800' : 'text-slate-400'}`}>{slot.day}</span>
                                            </div>
                                            {slot.isAvailable ? (
                                                <div className="flex items-center gap-2">
                                                    <input type="time" className="border rounded px-2 py-1 text-sm" value={slot.startTime} onChange={(e) => handleAvailabilityChange(index, 'startTime', e.target.value)} />
                                                    <span className="text-slate-400">-</span>
                                                    <input type="time" className="border rounded px-2 py-1 text-sm" value={slot.endTime} onChange={(e) => handleAvailabilityChange(index, 'endTime', e.target.value)} />
                                                </div>
                                            ) : (
                                                <span className="text-xs text-slate-400 font-medium px-4">Unavailable</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* STEP 4: EMERGENCY CONTACT */}
                        {step === 4 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Emergency Contacts</h2>
                                <p className="text-sm text-slate-500">Crucial for HR and safety protocols. Who should we contact in an emergency?</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Contact Name</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.emergencyContact?.name} onChange={e => handleInputChange('emergencyContact.name', e.target.value)} /></div>
                                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Relationship</label><input type="text" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.emergencyContact?.relationship} onChange={e => handleInputChange('emergencyContact.relationship', e.target.value)} /></div>
                                    <div className="md:col-span-2"><label className="block text-sm font-bold text-slate-700 mb-1">Emergency Phone</label><input type="tel" required className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none" value={formData.emergencyContact?.phone} onChange={e => handleInputChange('emergencyContact.phone', e.target.value)} /></div>
                                </div>
                            </div>
                        )}

                        {/* STEP 5: HEALTH & UNIFORM */}
                        {step === 5 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Health & Equipment</h2>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Uniform Size (Tunic)</label>
                                        <div className="flex gap-2">
                                            {['XS','S','M','L','XL','XXL'].map(size => (
                                                <button key={size} type="button" onClick={() => handleInputChange('uniformSize', size)} className={`w-10 h-10 rounded-lg font-bold text-sm border transition-colors ${formData.uniformSize === size ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{size}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Vaccination Status</label>
                                        <div className="space-y-2">
                                            <label className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                                                <input type="checkbox" className="w-5 h-5 text-red-600 rounded focus:ring-red-500" checked={formData.vaccinations?.covid} onChange={e => handleInputChange('vaccinations.covid', e.target.checked)} />
                                                <span className="ml-3 text-sm text-slate-700">COVID-19 (Full Course)</span>
                                            </label>
                                            <label className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                                                <input type="checkbox" className="w-5 h-5 text-red-600 rounded focus:ring-red-500" checked={formData.vaccinations?.flu} onChange={e => handleInputChange('vaccinations.flu', e.target.checked)} />
                                                <span className="ml-3 text-sm text-slate-700">Seasonal Flu</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 6: DOCUMENT UPLOAD */}
                        {step === 6 && (
                            <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h2 className="text-xl font-bold text-slate-800 border-b pb-4">Document Submission</h2>
                                <p className="text-sm text-slate-500">Please upload clear photos or PDFs of the following documents. These are required for compliance.</p>
                                
                                <div className="grid grid-cols-1 gap-4">
                                    {[
                                        'ID / Passport', 
                                        'NIE/TIE Scan', 
                                        'Social Security Proof', 
                                        'Criminal Record Check', 
                                        'Qualifications'
                                    ].map((docType) => {
                                        const isUploaded = uploadedDocs.has(docType);
                                        return (
                                            <div key={docType} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${isUploaded ? 'border-emerald-200 bg-emerald-50' : 'border-dashed border-slate-300 bg-slate-50'}`}>
                                                <div className="flex items-center">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${isUploaded ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                                                        {isUploaded ? <CheckCircle size={20} /> : <FileText size={20} />}
                                                    </div>
                                                    <div>
                                                        <h4 className={`font-bold ${isUploaded ? 'text-emerald-900' : 'text-slate-700'}`}>{docType}</h4>
                                                        <p className="text-xs text-slate-500 flex items-center">
                                                            {isUploaded ? <><span className="w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>Ready to submit</> : 'Required'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleFileUpload(docType)}
                                                    disabled={isUploaded}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center ${isUploaded ? 'bg-white text-emerald-600 shadow-sm' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
                                                >
                                                    {isUploaded ? 'Uploaded' : <><Upload size={14} className="mr-2" /> Select File</>}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-6 flex items-start p-4 bg-slate-100 rounded-lg">
                                    <input type="checkbox" required className="mt-1 w-5 h-5 text-red-600 focus:ring-red-500 border-gray-300 rounded" />
                                    <label className="ml-3 text-sm text-slate-600">
                                        I confirm that the information provided is accurate and I agree to the processing of my personal data for employment purposes in accordance with GDPR.
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* FOOTER */}
                        <div className="px-8 py-6 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                            {step > 1 ? (
                                <button type="button" onClick={() => setStep(step - 1)} className="flex items-center text-slate-600 font-bold hover:text-slate-900">
                                    <ChevronLeft size={20} className="mr-1" /> Back
                                </button>
                            ) : (<div></div>)}

                            {step < 6 ? (
                                <button type="button" onClick={() => setStep(step + 1)} className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-red-700 transition-all">
                                    Next Step <ArrowRight size={18} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-emerald-700 transition-all">
                                    <Save size={18} className="mr-2" /> Complete Onboarding
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                
                <div className="text-center mt-8 text-xs text-slate-400">
                    © 2025 Angels Nursing Care S.L. • Staff Portal
                </div>
            </div>
        </div>
    );
};

export default StaffOnboarding;