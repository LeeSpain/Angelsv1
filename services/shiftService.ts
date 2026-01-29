
import { Shift, ShiftStatus, Region, Client, Staff, User, CareSlot } from '../types';
import { mockShifts, mockClients, mockStaff } from './mockData';

type Listener = (shifts: Shift[]) => void;

class ShiftService {
    private shifts: Shift[];
    private listeners: Set<Listener>;
    private STORAGE_KEY = 'angels_db_shifts';

    constructor() {
        this.listeners = new Set();
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            this.shifts = JSON.parse(stored);
        } else {
            this.shifts = [...mockShifts];
            this.persist();
        }
    }

    private persist() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.shifts));
        this.notify();
    }

    getAllShifts(): Shift[] {
        return [...this.shifts];
    }

    getShiftsForStaff(staffId: string): Shift[] {
        return this.shifts.filter(s => s.staffId === staffId);
    }

    getShiftsForClient(clientId: string): Shift[] {
        return this.shifts.filter(s => s.clientId === clientId);
    }

    // --- ROTA DRAFTING ENGINE ---

    generateDraftRota(weekStart: string, region: Region, user: User): number {
        const targetClients = mockClients.filter(c => 
            (region === 'All' || c.region === region) && 
            c.status === 'Active' && 
            c.careRequirement
        );

        let createdCount = 0;
        const weekStartDate = new Date(weekStart);

        targetClients.forEach(client => {
            const req = client.careRequirement!;
            if (!req.weeklyPattern) return;
            
            req.weeklyPattern.forEach((slot, dayIndex) => {
                if (!slot.isActive) return;

                const slotDate = new Date(weekStartDate);
                slotDate.setDate(weekStartDate.getDate() + dayIndex);
                const dateStr = slotDate.toISOString().split('T')[0];

                const existing = this.shifts.find(s => 
                    s.clientId === client.id && 
                    s.date === dateStr && 
                    s.startTime === slot.startTime
                );
                
                if (!existing) {
                    const newShift: Shift = {
                        id: `draft_${Date.now()}_${client.id}_${dayIndex}`,
                        date: dateStr,
                        startTime: slot.startTime,
                        endTime: slot.endTime,
                        type: req.serviceType,
                        status: 'Draft',
                        clientId: client.id,
                        staffId: '', // Fix: added required staffId property
                        auditLog: [{
                            action: 'System Draft Created from Care Plan Pattern',
                            userId: user.id,
                            userName: user.name,
                            timestamp: new Date().toISOString()
                        }]
                    };
                    this.shifts.push(newShift);
                    createdCount++;
                }
            });
        });

        this.persist();
        return createdCount;
    }

    validateAssignment(shift: Partial<Shift>, staffId: string): { blocks: string[], warnings: string[] } {
        const staff = mockStaff.find(s => s.id === staffId);
        const blocks: string[] = [];
        const warnings: string[] = [];

        if (!staff) return { blocks: ['Staff not found'], warnings: [] };

        if (staff.complianceStatus !== 'Compliant') {
            blocks.push(`Staff non-compliant: ${staff.complianceStatus}`);
        }

        if (shift.type === 'Nursing Procedure' && staff.role !== 'Registered Nurse' && staff.role !== 'Lead Nurse') {
            blocks.push('Role Mismatch: Specialist procedure requires RN');
        }

        const overlaps = this.shifts.find(s => 
            s.staffId === staffId && 
            s.date === shift.date && 
            s.id !== shift.id &&
            s.status !== 'Cancelled' &&
            ((shift.startTime! >= s.startTime && shift.startTime! < s.endTime) ||
             (shift.endTime! > s.startTime && shift.endTime! <= s.endTime))
        );
        if (overlaps) {
            blocks.push(`Time Conflict: Overlaps with shift for ${mockClients.find(c => c.id === overlaps.clientId)?.firstName}`);
        }

        return { blocks, warnings };
    }

    upsertShift(shift: Shift, user: User, note?: string) {
        const index = this.shifts.findIndex(s => s.id === shift.id);
        const prevStatus = index !== -1 ? this.shifts[index].status : undefined;
        
        const auditEntry = {
            action: index !== -1 ? 'Updated' : 'Created',
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
            previousStatus: prevStatus,
            newStatus: shift.status,
            notes: note
        };

        const updatedShift = {
            ...shift,
            auditLog: [...(shift.auditLog || []), auditEntry]
        };

        if (index !== -1) {
            this.shifts[index] = updatedShift;
        } else {
            this.shifts.push(updatedShift);
        }
        this.persist();
    }

    publishRota(weekStart: string, region: Region, user: User) {
        this.shifts = this.shifts.map(s => {
            const client = mockClients.find(c => c.id === s.clientId);
            if (s.status === 'Draft' && s.staffId && s.date >= weekStart && (region === 'All' || client?.region === region)) {
                return {
                    ...s,
                    status: 'Sent' as ShiftStatus,
                    auditLog: [...s.auditLog, {
                        action: 'Published to Staff',
                        userId: user.id,
                        userName: user.name,
                        timestamp: new Date().toISOString(),
                        previousStatus: 'Draft',
                        newStatus: 'Sent'
                    }]
                };
            }
            return s;
        });
        this.persist();
    }

    updateStatus(id: string, newStatus: ShiftStatus, user: User, reason?: string) {
        const idx = this.shifts.findIndex(s => s.id === id);
        if (idx === -1) return;

        const prev = this.shifts[idx].status;
        this.shifts[idx] = {
            ...this.shifts[idx],
            status: newStatus,
            changeReason: reason,
            auditLog: [...this.shifts[idx].auditLog, {
                action: `Status Change: ${newStatus}`,
                userId: user.id,
                userName: user.name,
                timestamp: new Date().toISOString(),
                previousStatus: prev,
                newStatus: newStatus,
                notes: reason
            }]
        };
        this.persist();
    }

    subscribe(listener: Listener): () => void {
        this.listeners.add(listener);
        listener(this.getAllShifts());
        return () => this.listeners.delete(listener);
    }

    private notify() {
        this.listeners.forEach(l => l([...this.shifts]));
    }
}

export const shiftService = new ShiftService();
