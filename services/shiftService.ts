
import { Shift } from '../types';
import { mockShifts } from './mockData';

type Listener = (shifts: Shift[]) => void;

class ShiftService {
    private shifts: Shift[];
    private listeners: Set<Listener>;

    constructor() {
        // Initialize with default mock data
        this.shifts = [...mockShifts];
        this.listeners = new Set();
    }

    // --- READ OPERATIONS ---
    getAllShifts(): Shift[] {
        return [...this.shifts];
    }

    getShiftsForClient(clientId: string): Shift[] {
        return this.shifts.filter(s => s.clientId === clientId);
    }

    getShiftsForStaff(staffId: string): Shift[] {
        return this.shifts.filter(s => s.staffId === staffId);
    }

    getShiftById(id: string): Shift | undefined {
        return this.shifts.find(s => s.id === id);
    }

    // --- WRITE OPERATIONS ---
    
    // Add or overwrite a single shift
    upsertShift(shift: Shift) {
        const index = this.shifts.findIndex(s => s.id === shift.id);
        if (index !== -1) {
            this.shifts[index] = shift;
        } else {
            this.shifts.push(shift);
        }
        this.notify();
    }

    deleteShift(id: string) {
        this.shifts = this.shifts.filter(s => s.id !== id);
        this.notify();
    }

    // Commit a whole roster (e.g. from the Planning Console)
    publishRoster(draftShifts: Shift[]) {
        // In a real app, this would likely be an API call to save specific date ranges
        // Here we merge the draft state into the main state
        draftShifts.forEach(draft => {
            const index = this.shifts.findIndex(s => s.id === draft.id);
            if (index !== -1) {
                this.shifts[index] = draft;
            } else {
                this.shifts.push(draft);
            }
        });
        
        console.log(`[ShiftService] Published ${draftShifts.length} shifts. Total shifts: ${this.shifts.length}`);
        this.notify();
    }

    // --- SUBSCRIPTION ---
    subscribe(listener: Listener): () => void {
        this.listeners.add(listener);
        // Immediately trigger with current state to sync new subscriber
        listener(this.getAllShifts());
        return () => this.listeners.delete(listener);
    }

    private notify() {
        const currentShifts = this.getAllShifts();
        this.listeners.forEach(listener => listener(currentShifts));
        
        // Sync back to mockData for legacy components accessing it directly
        mockShifts.length = 0;
        mockShifts.push(...currentShifts);
    }
}

export const shiftService = new ShiftService();
