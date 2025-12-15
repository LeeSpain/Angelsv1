
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    User, Phone, Mail, CheckCircle, ArrowLeft, HeartHandshake,
    Users, ChevronRight, Navigation, MapPin, Calendar, Activity, 
    ShieldAlert, Stethoscope, AlertCircle
} from 'lucide-react';
import { mockClients, mockStaff } from '../services/mockData';
import { Client } from '../types';

const PublicAppointmentRequest: React.FC = () => {
    const [step, setStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [assignedNurse, setAssignedNurse] = useState<{name: string, region: string} | null>(null);
    
    // Form State
    const [bookingFor, setBookingFor] = useState<'Self' | 'Family'>('Family');
    const [formData, setFormData] = useState({
        // Requester (The person filling the form)
        requesterName: '',
        requesterPhone: '',
        requesterEmail: '',
        requesterRelation: 'Child',

        // Patient (The person needing care)
        patientFirstName: '',
        patientLastName: '',
        patientDob: '',
        patientGender: 'Female',
        patientNationality: '',
        patientNie: '', // Optional for initial inquiry
        
        // Logistics
        address: '',
        city: '',
        region: 'Costa del Sol' as const,
        postalCode: '',
        mapCoordinates: null as {x: number, y: number} | null,
        
        // Care Profile (Maps to CRM fields)
        serviceType: 'Personal Care', // Primary Condition / Reason
        mobilityLevel: 'Independent', // Maps to Care Level
        specificNeeds: [] as string[], // e.g., 'Incontinence', 'Dementia'
        urgency: 'As soon as possible',
        notes: ''
    });

    const [isMapOpen, setIsMapOpen] = useState(false);

    // Auto-fill patient details if booking for self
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // --- CRM MAPPING LOGIC ---

        // 1. Identify Regional Lead Nurse
        // We look for a staff member with role 'Lead Nurse' in the specific region
        const leadNurse = mockStaff.find(s => 
            s.role === 'Lead Nurse' && 
            s.region === formData.region
        );

        if (leadNurse) {
            setAssignedNurse({
                name: `${leadNurse.firstName} ${leadNurse.lastName}`,
                region: formData.region
            });
        }

        // 2. Estimate Care Level based on Mobility
        let estimatedCareLevel: 'Low' | 'Medium' | 'High' = 'Low';
        if (formData.mobilityLevel === 'Assisted') estimatedCareLevel = 'Medium';
        if (formData.mobilityLevel === 'Bedbound') estimatedCareLevel = 'High';
        if (formData.specificNeeds.includes('Dementia Care')) estimatedCareLevel = 'High';

        // 3. Construct Emergency Contacts (Add requester if family)
        const emergencyContacts = [];
        if (bookingFor === 'Family') {
            emergencyContacts.push({
                name: formData.requesterName,
                relationship: formData.requesterRelation,
                phone: formData.requesterPhone
            });
        }

        // 4. Create the Client Object
        const newClientId = `lead_${Date.now()}`;
        const newLead: Client = {
            id: newClientId,
            firstName: formData.patientFirstName,
            lastName: formData.patientLastName,
            email: bookingFor === 'Self' ? formData.requesterEmail : '', 
            phone: bookingFor === 'Self' ? formData.requesterPhone : '',
            
            // Location
            region: formData.region,
            city: formData.city,
            address: formData.address,
            postalCode: formData.postalCode,
            accessInstructions: formData.mapCoordinates ? 'Location pinned on digital map.' : '',
            
            // Status
            status: 'Assessment', // CRITICAL: Places them in the "Leads" bucket
            
            // Demographics
            dob: formData.patientDob,
            gender: formData.patientGender,
            nationality: formData.patientNationality,
            nie: formData.patientNie,
            
            // Clinical Profile
            careLevel: estimatedCareLevel,
            primaryCondition: formData.serviceType, 
            medicalConditions: [], 
            medications: [],
            allergies: [],
            dnrStatus: false,
            
            // Contacts
            emergencyContacts: emergencyContacts,
            familyAccess: [],
            
            // Initial Narrative (The "Story")
            recentNotes: [{
                id: `note_${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                author: 'System (Web Intake)',
                content: `**New Web Inquiry - ACTION REQUIRED**
- **Region:** ${formData.region}
- **Assigned To:** ${leadNurse ? `${leadNurse.firstName} ${leadNurse.lastName} (Lead Nurse)` : 'Admin Queue (No Lead Found)'}
- **Urgency:** ${formData.urgency}
- **Mobility:** ${formData.mobilityLevel}
- **Specific Needs:** ${formData.specificNeeds.join(', ') || 'None'}
- **Notes:** ${formData.notes}
${bookingFor === 'Family' ? `- **Requester:** ${formData.requesterName} (${formData.requesterRelation}) - ${formData.requesterPhone}` : ''}

**Workflow Status:** 
1. Form received.
2. Auto-routed to ${leadNurse ? leadNurse.firstName : 'Admin'}.
3. Copy sent to Admin Dashboard.`,
                category: 'Admin',
                isFlagged: true // Flag it so admin sees it immediately in "Critical Actions"
            }],
            
            documents: [],
            careTasks: [],
            billingType: 'Private',
            invoices: []
        };

        // 5. Update Stores
        
        // Add to Client List
        console.log("Saving new lead to CRM:", newLead);
        mockClients.unshift(newLead); 

        // AUTO-ASSIGN: Add this client to the Lead Nurse's assigned list
        if (leadNurse) {
            leadNurse.assignedClientIds.push(newClientId);
            console.log(`Auto-assigned client ${newLead.firstName} to Lead Nurse ${leadNurse.firstName}`);
        }

        setTimeout(() => setIsSubmitted(true), 800);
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
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Request Received</h1>
                    <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                        Thank you for contacting Angels Nursing Care. 
                        <br/><br/>
                        A file has been created for <strong>{formData.patientFirstName} {formData.patientLastName}</strong>.
                        <br/><br/>
                        {assignedNurse ? (
                            <>
                                Our Lead Nurse for {assignedNurse.region}, <strong>{assignedNurse.name}</strong>, has been notified and will contact you shortly to schedule the assessment.
                            </>
                        ) : (
                            <>
                                Our Clinical Director will call <strong>{formData.requesterName}</strong> within 24 hours.
                            </>
                        )}
                        <br/><br/>
                        <span className="text-xs text-slate-400">A copy of this request has been securely logged with our Head Office Admin team.</span>
                    </p>
                    <Link to="/login" className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
                        Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans">
            <div className="max-w-3xl mx-auto">
                {/* Header Link */}
                <Link to="/login" className="inline-flex items-center text-slate-500 hover:text-slate-800 mb-8 transition-colors text-sm font-medium">
                    <ArrowLeft size={16} className="mr-1" /> Back to Home
                </Link>
                
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-red-600 text-white rounded-2xl shadow-lg shadow-red-900/20 mb-4">
                        <HeartHandshake size={28} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Book an Initial Assessment</h1>
                    <p className="text-slate-500 max-w-sm mx-auto">
                        Provide us with some initial details so our regional Lead Nurse can prepare for your care assessment.
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                    {/* Stepper Header */}
                    <div className="bg-slate-50 border-b border-slate-100 px-6 py-4">
                        <div className="flex justify-between items-center max-w-lg mx-auto">
                            {[
                                { num: 1, label: 'Contact' },
                                { num: 2, label: 'Patient Info' },
                                { num: 3, label: 'Care Needs' }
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
                        
                        {/* STEP 1: CONTACT (REQUESTER) */}
                        {step === 1 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div className="text-center mb-6">
                                    <h2 className="text-xl font-bold text-slate-800">Who is this request for?</h2>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto mb-8">
                                    <button 
                                        type="button"
                                        onClick={() => setBookingFor('Family')}
                                        className={`p-5 rounded-xl border-2 text-center transition-all ${bookingFor === 'Family' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                                    >
                                        <Users className="mx-auto mb-2" size={28} />
                                        <div className="font-bold text-sm">Family Member</div>
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setBookingFor('Self')}
                                        className={`p-5 rounded-xl border-2 text-center transition-all ${bookingFor === 'Self' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                                    >
                                        <User className="mx-auto mb-2" size={28} />
                                        <div className="font-bold text-sm">Myself</div>
                                    </button>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <h3 className="text-sm font-bold text-slate-500 uppercase mb-2">Your Contact Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                                            <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" placeholder="Jane Doe" value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">Your Phone</label>
                                            <input type="tel" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" placeholder="+34 600..." value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold text-slate-700 mb-1">Your Email</label>
                                            <input type="email" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" placeholder="jane@example.com" value={formData.requesterEmail} onChange={e => setFormData({...formData, requesterEmail: e.target.value})} />
                                        </div>
                                        {bookingFor === 'Family' && (
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-bold text-slate-700 mb-1">Relationship to Patient</label>
                                                <select className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm bg-white" value={formData.requesterRelation} onChange={e => setFormData({...formData, requesterRelation: e.target.value})}>
                                                    <option>Child / Grandchild</option>
                                                    <option>Spouse / Partner</option>
                                                    <option>Sibling</option>
                                                    <option>Friend / Neighbor</option>
                                                    <option>Professional (Doctor/Social Worker)</option>
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: PATIENT DEMOGRAPHICS */}
                        {step === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div className="text-center mb-6">
                                    <h2 className="text-xl font-bold text-slate-800">Patient Details</h2>
                                    <p className="text-sm text-slate-500">Who will receive the care?</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                                        <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" value={formData.patientFirstName} onChange={e => setFormData({...formData, patientFirstName: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                                        <input type="text" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" value={formData.patientLastName} onChange={e => setFormData({...formData, patientLastName: e.target.value})} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                                        <input type="date" required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" value={formData.patientDob} onChange={e => setFormData({...formData, patientDob: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                                        <select className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm bg-white" value={formData.patientGender} onChange={e => setFormData({...formData, patientGender: e.target.value})}>
                                            <option>Female</option>
                                            <option>Male</option>
                                            <option>Prefer not to say</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Nationality (Optional)</label>
                                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm" placeholder="e.g. British, Spanish..." value={formData.patientNationality} onChange={e => setFormData({...formData, patientNationality: e.target.value})} />
                                    <p className="text-[10px] text-slate-400 mt-1">Helpful for matching language-speaking staff.</p>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: CARE NEEDS & LOCATION */}
                        {step === 3 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                
                                {/* LOCATION */}
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><MapPin size={16} className="mr-2 text-red-500"/> Location of Care</h3>
                                    <div className="space-y-3">
                                        <input type="text" required placeholder="Street Address / Urbanization" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input type="text" required placeholder="City" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                                            <select className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm outline-none bg-white" value={formData.region} onChange={e => setFormData({...formData, region: e.target.value as any})}>
                                                <option value="Costa del Sol">Costa del Sol</option>
                                                <option value="Costa Blanca">Costa Blanca</option>
                                                <option value="Costa Almeria">Costa Almeria</option>
                                            </select>
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={() => setIsMapOpen(true)}
                                            className={`w-full py-2 rounded-lg text-xs font-bold border-2 border-dashed flex items-center justify-center transition-colors ${formData.mapCoordinates ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'border-slate-300 text-slate-500 hover:border-red-400 hover:text-red-500'}`}
                                        >
                                            {formData.mapCoordinates ? <><CheckCircle size={14} className="mr-2"/> Location Pinned</> : <><Navigation size={14} className="mr-2"/> Pin Exact Location (Optional)</>}
                                        </button>
                                        {/* Map Overlay Logic */}
                                        {isMapOpen && (
                                            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                                                <div className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-lg">
                                                    <div className="bg-slate-900 text-white p-3 flex justify-between items-center">
                                                        <span className="text-sm font-bold">Tap map to set location</span>
                                                        <button onClick={() => setIsMapOpen(false)}><ArrowLeft size={16} /></button>
                                                    </div>
                                                    <div className="h-64 bg-slate-200 relative cursor-crosshair" onClick={handleMapClick}>
                                                        <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover opacity-20"></div>
                                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-slate-500 font-bold">Map Simulation</div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* CLINICAL NEEDS */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><Stethoscope size={16} className="mr-2 text-blue-500"/> Care Requirements</h3>
                                    
                                    <div className="mb-4">
                                        <label className="block text-xs font-bold text-slate-500 mb-2">Patient Mobility</label>
                                        <div className="flex gap-2">
                                            {['Independent', 'Assisted', 'Bedbound'].map(level => (
                                                <button 
                                                    key={level}
                                                    type="button"
                                                    onClick={() => setFormData({...formData, mobilityLevel: level})}
                                                    className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${formData.mobilityLevel === level ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'}`}
                                                >
                                                    {level}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-xs font-bold text-slate-500 mb-2">Specific Needs (Select all that apply)</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {['Personal Care', 'Medication Help', 'Dementia Care', 'Incontinence', 'Companionship', 'Post-Op', 'Night Care', 'Palliative'].map(need => (
                                                <button 
                                                    key={need}
                                                    type="button"
                                                    onClick={() => handleSpecificNeedToggle(need)}
                                                    className={`py-2 px-3 text-xs font-medium rounded-lg text-left border transition-all flex items-center justify-between ${formData.specificNeeds.includes(need) ? 'bg-red-50 border-red-200 text-red-800' : 'bg-white border-slate-200 text-slate-600'}`}
                                                >
                                                    {need}
                                                    {formData.specificNeeds.includes(need) && <CheckCircle size={12} className="text-red-600"/>}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Additional Notes / Urgency</label>
                                        <textarea 
                                            className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none text-sm min-h-[80px]"
                                            placeholder="E.g. Needs start next Monday. Patient has specific routine..."
                                            value={formData.notes}
                                            onChange={e => setFormData({...formData, notes: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* NAVIGATION FOOTER */}
                        <div className="flex justify-between pt-6 border-t border-slate-100">
                            {step > 1 ? (
                                <button type="button" onClick={() => setStep(step - 1)} className="flex items-center text-slate-500 font-bold hover:text-slate-800 px-4 py-2">
                                    <ArrowLeft size={16} className="mr-1" /> Back
                                </button>
                            ) : (<div></div>)}

                            {step < 3 ? (
                                <button type="button" onClick={() => { if(formData.requesterName) setStep(step + 1); }} disabled={!formData.requesterName} className="bg-slate-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-colors flex items-center disabled:opacity-50">
                                    Next Step <ChevronRight size={16} className="ml-2" />
                                </button>
                            ) : (
                                <button type="submit" className="bg-red-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20 flex items-center">
                                    Submit Request <CheckCircle size={18} className="ml-2" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>
                <p className="text-center text-xs text-slate-400 mt-8">Securely transmitted using 256-bit encryption. GDPR Compliant.</p>
            </div>
        </div>
    );
};

export default PublicAppointmentRequest;
