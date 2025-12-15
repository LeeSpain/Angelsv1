
import React, { useState, useRef } from 'react';
import { 
    FileText, Upload, CheckCircle2, AlertTriangle, PenTool, 
    Smartphone, Download, Eye, Send, Lock, Archive
} from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { Contract, Staff } from '../types';
import { signatureService } from '../services/signatureService';
import { api } from '../services/api';
import Modal from './Modal';
import { usePermissions } from '../hooks/usePermissions';

interface ContractManagerProps {
    staff: Staff;
    contracts: Contract[];
    onUpdate: (contracts: Contract[]) => void;
    userRole: 'admin' | 'staff' | 'accountant';
}

const ContractManager: React.FC<ContractManagerProps> = ({ staff, contracts, onUpdate, userRole }) => {
    const { can } = usePermissions();
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isSignOpen, setIsSignOpen] = useState(false);
    
    // Signing State
    const [signingStep, setSigningStep] = useState(1); // 1: Review, 2: Draw, 3: OTP
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [otp, setOtp] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    
    const sigCanvas = useRef<any>({});

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const newContract = await api.contracts.upload(staff.id, formData);
            // Transform backend shape if necessary (backend returns 'extractedJson', frontend expects 'meta')
            const mappedContract = {
                ...newContract,
                meta: (newContract as any).extractedJson || newContract.meta
            };
            onUpdate([...contracts, mappedContract]);
            setIsUploadOpen(false);
        } catch (error) {
            alert("Upload failed. Ensure backend is running.");
        }
    };

    // HR Transition: Uploaded -> Ready to Sign
    const handleHrVerify = async (contractId: string) => {
        if (!can('contract:verify_hr')) return;
        
        // In a real app, we'd open a modal to edit 'meta' first. 
        // Here we just confirm existing extracted meta.
        const contract = contracts.find(c => c.id === contractId);
        if (!contract) return;

        try {
            await api.contracts.confirm(contractId, contract.meta);
            const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'READY_TO_SIGN' as const } : c);
            onUpdate(updated);
        } catch (error) {
            alert("Verification failed");
        }
    };

    // HR Transition: Signed -> Approved
    const handleHrApproveSignature = async (contractId: string) => {
        if (!can('contract:verify_hr')) return;
        try {
            await api.contracts.approve(contractId);
            const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'AWAITING_ACCOUNTANT_CONFIRMATION' as const } : c);
            onUpdate(updated);
        } catch (e) { alert("Approval failed"); }
    };

    // Accountant Transition: Approved -> Filed
    const handleAccountantFile = async (contractId: string) => {
        if (!can('contract:file_legal')) return;
        try {
            await api.contracts.finalize(contractId);
            const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'FILED_COMPLETED' as const } : c);
            onUpdate(updated);
            alert("Contract filed successfully.");
        } catch (e) { alert("Filing failed"); }
    };

    // Archive
    const handleArchive = (contractId: string) => {
        if (!can('staff:delete')) return; 
        const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'ARCHIVED' as const } : c);
        onUpdate(updated);
    };

    const handleSignStart = () => {
        setIsSignOpen(true);
        setSigningStep(1);
        setSignatureData(null);
        setOtp('');
    };

    const handleRequestOtp = async () => {
        const activeContract = contracts.find(c => c.status === 'READY_TO_SIGN');
        if (!activeContract) return;

        setIsProcessing(true);
        try {
            await api.contracts.sendOtp(activeContract.id);
            setSigningStep(3);
        } catch (e) {
            alert("Failed to send OTP");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleVerifySign = async () => {
        setIsProcessing(true);
        try {
            const activeContract = contracts.find(c => c.status === 'READY_TO_SIGN');
            if (!activeContract) return;

            const { evidence } = await signatureService.verifyAndSign(
                activeContract.id, 
                otp, 
                signatureData!, 
                `${staff.firstName} ${staff.lastName}`
            );
            
            const updated = contracts.map(c => c.id === activeContract.id ? { 
                ...c, 
                status: 'SIGNED_PENDING_APPROVAL' as const,
                signature: evidence 
            } : c);
            
            onUpdate(updated);
            setIsSignOpen(false);
            alert("Contract Signed Successfully! Pending HR Approval.");
        } catch (e) {
            alert("Invalid OTP or Signing Error");
        } finally {
            setIsProcessing(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch(status) {
            case 'FILED_COMPLETED': return 'bg-emerald-100 text-emerald-700';
            case 'READY_TO_SIGN': return 'bg-amber-100 text-amber-700';
            case 'SIGNED_PENDING_APPROVAL': return 'bg-blue-100 text-blue-700';
            case 'AWAITING_ACCOUNTANT_CONFIRMATION': return 'bg-purple-100 text-purple-700';
            case 'ARCHIVED': return 'bg-slate-200 text-slate-500';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Contracts</h3>
                {can('contract:upload') && (
                    <div className="relative">
                        <input type="file" id="contract-upload" className="hidden" accept=".pdf" onChange={handleUpload} />
                        <label htmlFor="contract-upload" className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center cursor-pointer hover:bg-slate-700">
                            <Upload size={14} className="mr-2" /> Upload New
                        </label>
                    </div>
                )}
            </div>

            <div className="space-y-3">
                {contracts.map(contract => (
                    <div key={contract.id} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="font-bold text-sm text-slate-800 flex items-center">
                                    <FileText size={16} className="mr-2 text-slate-400" />
                                    {contract.meta.contractType} Contract
                                </div>
                                <div className="text-xs text-slate-500 mt-1">Created: {new Date(contract.createdAt).toLocaleDateString()}</div>
                            </div>
                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getStatusColor(contract.status)}`}>
                                {contract.status.replace(/_/g, ' ')}
                            </span>
                        </div>

                        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-50">
                            {/* HR Confirmation */}
                            {contract.status === 'UPLOADED_PARSED' && can('contract:verify_hr') && (
                                <button onClick={() => handleHrVerify(contract.id)} className="flex-1 bg-purple-600 text-white py-1.5 rounded text-xs font-bold hover:bg-purple-700">
                                    Verify & Send to Staff
                                </button>
                            )}

                            {/* Staff Signing */}
                            {contract.status === 'READY_TO_SIGN' && userRole === 'staff' && (
                                <button onClick={handleSignStart} className="flex-1 bg-red-600 text-white py-1.5 rounded text-xs font-bold hover:bg-red-700 animate-pulse">
                                    Review & Sign
                                </button>
                            )}

                            {/* HR Approval */}
                            {contract.status === 'SIGNED_PENDING_APPROVAL' && can('contract:verify_hr') && (
                                <button onClick={() => handleHrApproveSignature(contract.id)} className="flex-1 bg-blue-600 text-white py-1.5 rounded text-xs font-bold hover:bg-blue-700">
                                    Approve Signature
                                </button>
                            )}

                            {/* Accountant Filing */}
                            {contract.status === 'AWAITING_ACCOUNTANT_CONFIRMATION' && can('contract:file_legal') && (
                                <button onClick={() => handleAccountantFile(contract.id)} className="flex-1 bg-emerald-600 text-white py-1.5 rounded text-xs font-bold hover:bg-emerald-700">
                                    Finalize & File
                                </button>
                            )}

                            <button className="text-slate-500 hover:text-blue-600 p-1.5 rounded bg-slate-50">
                                <Eye size={16} />
                            </button>
                            {contract.status === 'FILED_COMPLETED' && (
                                <button className="text-slate-500 hover:text-emerald-600 p-1.5 rounded bg-slate-50">
                                    <Download size={16} />
                                </button>
                            )}
                            {contract.status === 'FILED_COMPLETED' && can('staff:delete') && (
                                <button onClick={() => handleArchive(contract.id)} className="text-slate-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50">
                                    <Archive size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {contracts.length === 0 && <div className="text-center text-slate-400 text-xs py-4">No contracts on file.</div>}
            </div>

            <Modal isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} title="Digital Signature">
                <div className="space-y-6">
                    {signingStep === 1 && (
                        <div className="text-center space-y-4">
                            <div className="h-64 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center">
                                <span className="text-slate-400">PDF Preview Placeholder</span>
                            </div>
                            <div className="flex items-start bg-blue-50 p-3 rounded-lg text-left">
                                <input type="checkbox" className="mt-1 mr-3" id="consent" />
                                <label htmlFor="consent" className="text-xs text-blue-900">
                                    I agree to sign this document electronically and understand that this signature has the same legal validity as a handwritten signature.
                                </label>
                            </div>
                            <button onClick={() => setSigningStep(2)} className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold">
                                Proceed to Sign
                            </button>
                        </div>
                    )}

                    {signingStep === 2 && (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-600">Please draw your signature below:</p>
                            <div className="border-2 border-dashed border-slate-300 rounded-xl bg-white overflow-hidden">
                                <SignatureCanvas 
                                    ref={sigCanvas}
                                    penColor="black"
                                    canvasProps={{width: 450, height: 200, className: 'sigCanvas'}}
                                />
                            </div>
                            <button onClick={() => sigCanvas.current.clear()} className="text-xs text-red-600 underline">Clear</button>
                            <button 
                                onClick={() => {
                                    if (sigCanvas.current.isEmpty()) return alert("Please sign first");
                                    setSignatureData(sigCanvas.current.toDataURL());
                                    handleRequestOtp();
                                }} 
                                disabled={isProcessing}
                                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold flex items-center justify-center"
                            >
                                {isProcessing ? "Sending OTP..." : "Verify Identity"}
                            </button>
                        </div>
                    )}

                    {signingStep === 3 && (
                        <div className="text-center space-y-6">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600">
                                <Smartphone size={32} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Enter Verification Code</h3>
                                <p className="text-sm text-slate-500">We sent a 6-digit code to {staff.phone.slice(-3).padStart(staff.phone.length, '*')}</p>
                            </div>
                            <input 
                                type="text" 
                                placeholder="000000" 
                                className="text-center text-3xl tracking-widest w-full border-b-2 border-slate-300 focus:border-blue-600 outline-none pb-2 font-mono"
                                maxLength={6}
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                            />
                            <button 
                                onClick={handleVerifySign}
                                disabled={otp.length !== 6 || isProcessing}
                                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold disabled:opacity-50"
                            >
                                {isProcessing ? "Sealing Document..." : "Confirm Signature"}
                            </button>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default ContractManager;
