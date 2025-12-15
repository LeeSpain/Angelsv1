
import { api } from './api';

export const signatureService = {
    // 1. Trigger OTP Generation via Backend
    requestOtp: async (method: 'SMS' | 'Email', target: string): Promise<string> => {
        // NOTE: The UI component calling this usually has the Contract ID context.
        // We return a success flag here, but the actual backend call is handled 
        // by the component via api.contracts.sendOtp for better flow control.
        return "OTP_SENT"; 
    },

    // 2. Orchestrate the verification and signing via Backend
    verifyAndSign: async (
        contractId: string, 
        otp: string, 
        signatureImage: string, 
        signerName: string
    ): Promise<{ success: boolean; evidence?: any }> => {
        
        try {
            // Step 1: Verify OTP
            await api.contracts.verifyOtp(contractId, otp);

            // Step 2: Complete Signing
            const evidence = await api.contracts.completeSign(contractId, signatureImage, signerName);

            return { success: true, evidence };
        } catch (error) {
            console.error("Signing failed", error);
            throw new Error("Invalid OTP or Signing Error");
        }
    }
};
