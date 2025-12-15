
// Mock Implementation of SES Signature Service
// Real implementation would use crypto subtle API for SHA-256 and generate real PDF pages

export const signatureService = {
    // 1. Generate OTP
    requestOtp: async (method: 'SMS' | 'Email', target: string): Promise<string> => {
        console.log(`Sending OTP to ${target} via ${method}`);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Mock fixed OTP for demo
        return "123456";
    },

    // 2. Verify and Sign
    verifyAndSign: async (
        contractId: string, 
        otp: string, 
        signatureImage: string, 
        signerName: string
    ): Promise<{ success: boolean; evidence?: any }> => {
        
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (otp !== "123456") {
            throw new Error("Invalid OTP");
        }

        // Mock generating hash and evidence
        const evidence = {
            signedAt: new Date().toISOString(),
            signerIp: '192.168.1.10', // Mock IP
            otpVerified: true,
            otpMethod: 'SMS',
            consentText: "I agree to the terms...",
            originalHash: "a1b2c3d4e5f6...", // Mock Hash
            signedHash: "f6e5d4c3b2a1...", // Mock Hash
            auditLogId: `audit_${Date.now()}`
        };

        return { success: true, evidence };
    }
};
