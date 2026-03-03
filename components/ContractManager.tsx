import React, { useState, useRef } from 'react';
import { 
    FileText, Upload, CheckCircle2, AlertTriangle, PenTool, 
    Smartphone, Download, Eye, Send, Lock, Archive, ChevronRight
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

        // Fix: api.contracts.upload expects a File object, not FormData. 
        // The implementation of api.contracts.upload handles the FormData creation.
        try {
            const newContract = await api.contracts.upload(staff.id, file);
            const mappedContract = {
                ...newContract,
                meta: (newContract as any).extractedJson || newContract.meta
            };
            onUpdate([...contracts, mappedContract as Contract]);
            setIsUploadOpen(false);
        } catch (error) {
            alert("Upload failed. Ensure backend is running.");
        }
    };

    const handleHrVerify = async (contractId: string) => {
        if (!can('contract:verify_hr')) return;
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

    const handleHrApproveSignature = async (contractId: string) => {
        if (!can('contract:verify_hr')) return;
        try {
            await api.contracts.approve(contractId);
            const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'AWAITING_ACCOUNTANT_CONFIRMATION' as const } : c);
            onUpdate(updated);
        } catch (e) { alert("Approval failed"); }
    };

    const handleAccountantFile = async (contractId: string) => {
        if (!can('contract:file_legal')) return;
        try {
            await api.contracts.finalize(contractId);
            const updated = contracts.map(c => c.id === contractId ? { ...c, status: 'FILED_COMPLETED' as const } : c);
            onUpdate(updated);
            alert("Contract filed successfully.");
        } catch (e) { alert("Filing failed"); }
    };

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
        } catch (e) { alert("Failed to send OTP"); }
        finally { setIsProcessing(false); }
    };

    const handleVerifySign = async () => {
        setIsProcessing(true);
        try {
            const activeContract = contracts.find(c => c.status === 'READY_TO_SIGN');
            if (!activeContract) return;
            const { evidence } = await signatureService.verifyAndSign(activeContract.id, otp, signatureData!, `${staff.firstName} ${staff.lastName}`);
            const updated = contracts.map(c => c.id === activeContract.id ? { ...c, status: 'SIGNED_PENDING_APPROVAL' as const, signature: evidence } : c);
            onUpdate(updated);
            setIsSignOpen(false);
        } catch (e) { alert("Invalid OTP or Signing Error"); }
        finally { setIsProcessing(false); }
    };

    const getStatusColor = (status: string) => {
        switch(status) {
            case 'FILED_COMPLETED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'READY_TO_SIGN': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'SIGNED_PENDING_APPROVAL': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'AWAITING_ACCOUNTANT_CONFIRMATION': return 'bg-purple-100 text-purple-700 border-purple-200';
            default: return 'bg-slate-100 text-slate-500 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest">Active Ledgers</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter mt-0.5">{contracts.length} Registered Contracts</p>
                </div>
                {can('contract:upload') && (
                    <div className="relative">
                        <input type="file" id="contract-upload" className="hidden" accept=".pdf" onChange={handleUpload} />
                        <label htmlFor="contract-upload" className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center cursor-pointer hover:bg-slate-800 shadow-md transition-all active:scale-95">
                            <Upload size={14} className="mr-2" /> Upload New
                        </label>
                    </div>
                )}
            </div>

            <div className="space-y-4">
                {contracts.map(contract => (
                    <div key={contract.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100"><FileText size={24} /></div>
                                <div>
                                    <div className="font-bold text-base text-slate-800">{contract.meta.contractType} Professional Agreement</div>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {contract.id} • Registered: {new Date(contract.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase border tracking-widest shadow-sm ${getStatusColor(contract.status)}`}>
                                {contract.status.replace(/_/g, ' ')}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
                            {contract.status === 'UPLOADED_PARSED' && can('contract:verify_hr') && (
                                <button onClick={() => handleHrVerify(contract.id)} className="flex-1 bg-purple-600 text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-purple-700 shadow-sm">Verify HR Gateway</button>
                            )}
                            {contract.status === 'READY_TO_SIGN' && userRole === 'staff' && (
                                <button onClick={handleSignStart} className="flex-1 bg-red-600 text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-700 animate-pulse">Proceed to Sign</button>
                            )}
                            {contract.status === 'SIGNED_PENDING_APPROVAL' && can('contract:verify_hr') && (
                                <button onClick={() => handleHrApproveSignature(contract.id)} className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700">Approve Signatures</button>
                            )}
                            {contract.status === 'AWAITING_ACCOUNTANT_CONFIRMATION' && can('contract:file_legal') && (
                                <button onClick={() => handleAccountantFile(contract.id)} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-700">Finalise & File</button>
                            )}
                            <div className="flex gap-2">
                                <button className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"><Eye size={16} /></button>
                                <button className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"><Download size={16} /></button>
                            </div>
                        </div>
                    </div>
                ))}
                {contracts.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-400">
                    <FileText size={48} strokeWidth={1} className="mb-4 opacity-20" />
                    <p className="text-xs font-bold uppercase tracking-widest">No employment history</p>
                  </div>
                )}
            </div>

            <Modal isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} title="Digital Clinical Signature">
                <div className="space-y-6">
                    {/* Step 1: Review */}
                    {signingStep === 1 && (
                        <div className="text-center space-y-4">
                            <div className="h-64 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center shadow-inner"><span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Secure PDF Render Area</span></div>
                            <div className="flex items-start bg-blue-50 p-4 rounded-xl text-left border border-blue-100"><input type="checkbox" className="mt-1 mr-3 w-4 h-4 rounded border-blue-300" id="consent" /><label htmlFor="consent" className="text-xs text-blue-900 font-medium leading-relaxed">I agree to sign this professional agreement electronically and understand that this signature has the same legal validity as a handwritten signature under Spanish Law.</label></div>
                            <button onClick={() => setSigningStep(2)} className="w-full bg-slate-950 text-white py-4 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-xl hover:bg-rose-600 transition-all active:scale-95">Open Signing Pad</button>
                        </div>
                    )}

                    {/* Step 2: Signature Drawing */}
                    {signingStep === 2 && (
                        <div className="space-y-4">
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center gap-3">
                                <PenTool size={20} className="text-blue-600 shrink-0" />
                                <p className="text-xs font-bold text-blue-900">Draw your signature below. This will be legally binding.</p>
                            </div>
                            <div className="border-2 border-slate-200 rounded-2xl overflow-hidden bg-white shadow-inner">
                                <SignatureCanvas
                                    ref={sigCanvas}
                                    canvasProps={{ width: 500, height: 200, className: 'w-full h-48' }}
                                    backgroundColor="white"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => sigCanvas.current.clear()}
                                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                                >Clear</button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (sigCanvas.current.isEmpty()) {
                                            alert('Please draw your signature first.');
                                            return;
                                        }
                                        setSignatureData(sigCanvas.current.toDataURL('image/png'));
                                        handleRequestOtp();
                                    }}
                                    disabled={isProcessing}
                                    className="flex-[2] py-3 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-rose-600 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isProcessing ? 'Sending OTP...' : <><Smartphone size={16} /> Verify with OTP</>}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: OTP Verification */}
                    {signingStep === 3 && (
                        <div className="space-y-6">
                            <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100 text-center">
                                <Smartphone size={32} className="mx-auto text-emerald-600 mb-3" />
                                <p className="text-sm font-bold text-emerald-900">Verification code sent</p>
                                <p className="text-xs text-emerald-700 mt-1">Enter the 6-digit code sent to your registered device.</p>
                            </div>
                            {signatureData && (
                                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Your Signature</p>
                                    <img src={signatureData} alt="Signature preview" className="h-16 mx-auto" />
                                </div>
                            )}
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Verification Code</label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                    placeholder="000000"
                                    className="w-full p-4 text-center text-2xl font-mono font-black tracking-[0.5em] bg-white border-2 border-slate-200 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleVerifySign}
                                disabled={otp.length < 6 || isProcessing}
                                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isProcessing ? 'Verifying...' : <><Lock size={16} /> Complete Signing</>}
                            </button>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default ContractManager;