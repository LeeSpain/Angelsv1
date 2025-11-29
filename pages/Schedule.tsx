import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save, Calendar as CalendarIcon } from 'lucide-react';
import Modal from '../components/Modal';

// Simplified Shift interface for grid display
interface GridShift {
    day: number; // 0-6 (Mon-Sun)
    time: string;
    client: string;
    staff: string;
    type: 'Visit' | 'Live-in' | 'Night';
}

const Schedule: React.FC = () => {
  // Date State Logic
  const [currentDate, setCurrentDate] = useState(new Date());

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  };

  const startOfWeek = getStartOfWeek(currentDate);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const handlePrevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const handleNextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const formatDateRange = () => {
    const end = new Date(startOfWeek);
    end.setDate(end.getDate() + 6);
    return `${startOfWeek.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })}`;
  };

  // Shift Logic
  const [shifts, setShifts] = useState<GridShift[]>([
    { day: 0, time: '09:00 - 11:00', client: 'Arthur T.', staff: 'Elena R.', type: 'Visit' },
    { day: 0, time: '14:00 - 18:00', client: 'Maria G.', staff: 'David M.', type: 'Live-in' },
    { day: 1, time: '09:00 - 11:00', client: 'Arthur T.', staff: 'Elena R.', type: 'Visit' },
    { day: 2, time: '09:00 - 11:00', client: 'Arthur T.', staff: 'Elena R.', type: 'Visit' },
    { day: 3, time: '20:00 - 08:00', client: 'John S.', staff: 'Sarah J.', type: 'Night' },
    { day: 4, time: '10:00 - 12:00', client: 'Maria G.', staff: 'David M.', type: 'Visit' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newShift, setNewShift] = useState({
      day: 0,
      startTime: '09:00',
      endTime: '10:00',
      client: 'Arthur T.',
      staff: 'Elena R.',
      type: 'Visit' as const
  });

  const handleAddShift = (e: React.FormEvent) => {
      e.preventDefault();
      const shift: GridShift = {
          day: Number(newShift.day),
          time: `${newShift.startTime} - ${newShift.endTime}`,
          client: newShift.client,
          staff: newShift.staff,
          type: newShift.type
      };
      setShifts([...shifts, shift]);
      setIsModalOpen(false);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-xl font-bold text-gray-800">Weekly Roster</h1>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1 shadow-sm flex-1 md:flex-none justify-between md:justify-start">
                <button onClick={handlePrevWeek} className="p-1 hover:bg-gray-100 rounded-md"><ChevronLeft size={20} className="text-gray-500" /></button>
                <div className="flex items-center mx-2 md:mx-4 text-sm font-medium text-gray-700 justify-center">
                    <CalendarIcon size={14} className="mr-2 text-gray-400 hidden sm:block" />
                    {formatDateRange()}
                </div>
                <button onClick={handleNextWeek} className="p-1 hover:bg-gray-100 rounded-md"><ChevronRight size={20} className="text-gray-500" /></button>
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm flex items-center ml-auto"
            >
                <Plus size={16} className="mr-2" /> <span className="hidden sm:inline">Add Shift</span><span className="sm:hidden">Add</span>
            </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl flex-1 flex flex-col shadow-sm overflow-hidden relative">
        <div className="overflow-x-auto flex-1 flex flex-col">
            <div className="min-w-[800px] flex-1 flex flex-col">
                {/* Header Row */}
                <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50 shrink-0">
                {weekDays.map((date, i) => {
                    const isToday = new Date().toDateString() === date.toDateString();
                    return (
                        <div key={i} className={`py-3 text-center border-r border-gray-200 last:border-r-0 ${isToday ? 'bg-red-50/50' : ''}`}>
                        <span className={`text-xs font-semibold uppercase block ${isToday ? 'text-red-600' : 'text-gray-500'}`}>
                            {date.toLocaleDateString('en-GB', { weekday: 'short' })}
                        </span>
                        <span className={`text-sm font-bold ${isToday ? 'text-red-700' : 'text-gray-700'}`}>
                            {date.getDate()}
                        </span>
                        </div>
                    );
                })}
                </div>

                {/* Grid Body */}
                <div className="grid grid-cols-7 flex-1 divide-x divide-gray-200 bg-white overflow-y-auto">
                    {weekDays.map((_, dayIndex) => (
                        <div key={dayIndex} className="p-2 space-y-2 relative min-h-[400px]">
                            {shifts
                                .filter(s => s.day === dayIndex)
                                .map((shift, i) => (
                                    <div key={i} className={`
                                        p-3 rounded-lg border text-left cursor-pointer transition-all hover:shadow-md group animate-in zoom-in-95 duration-200
                                        ${shift.type === 'Night' ? 'bg-slate-800 border-slate-700 text-slate-100' : 
                                        shift.type === 'Live-in' ? 'bg-purple-50 border-purple-100' : 'bg-white border-red-100 shadow-sm'}
                                    `}>
                                        <div className="flex items-center text-xs font-semibold mb-1">
                                            <Clock size={12} className="mr-1 opacity-70" />
                                            {shift.time}
                                        </div>
                                        <div className="font-bold text-sm truncate">{shift.client}</div>
                                        <div className={`text-xs mt-1 truncate ${shift.type === 'Night' ? 'text-slate-400' : 'text-gray-500'}`}>
                                            {shift.staff}
                                        </div>
                                    </div>
                                ))
                            }
                            {/* Empty State Placeholder for visual balance */}
                            {shifts.filter(s => s.day === dayIndex).length === 0 && (
                                <div className="h-full w-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => { setNewShift({...newShift, day: dayIndex}); setIsModalOpen(true); }}
                                        className="p-2 rounded-full bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New Shift">
          <form onSubmit={handleAddShift} className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
                       <select 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newShift.day}
                            onChange={e => setNewShift({...newShift, day: parseInt(e.target.value)})}
                       >
                           {weekDays.map((d, i) => <option key={i} value={i}>{d.toLocaleDateString('en-GB', { weekday: 'long' })}</option>)}
                       </select>
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Shift Type</label>
                       <select 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newShift.type}
                            onChange={e => setNewShift({...newShift, type: e.target.value as any})}
                       >
                           <option value="Visit">Visit</option>
                           <option value="Live-in">Live-in</option>
                           <option value="Night">Night Shift</option>
                       </select>
                   </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                       <input 
                            type="time" 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newShift.startTime}
                            onChange={e => setNewShift({...newShift, startTime: e.target.value})}
                       />
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                       <input 
                            type="time" 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newShift.endTime}
                            onChange={e => setNewShift({...newShift, endTime: e.target.value})}
                       />
                   </div>
               </div>
               <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                   <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newShift.client}
                        onChange={e => setNewShift({...newShift, client: e.target.value})}
                   >
                       <option>Arthur T.</option>
                       <option>Maria G.</option>
                       <option>John S.</option>
                   </select>
               </div>
               <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Staff Member</label>
                   <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newShift.staff}
                        onChange={e => setNewShift({...newShift, staff: e.target.value})}
                   >
                       <option>Elena R.</option>
                       <option>David M.</option>
                       <option>Sarah J.</option>
                   </select>
               </div>

               <div className="pt-4 flex justify-end gap-3">
                    <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                    >
                        <Save size={16} className="mr-2" /> Add Shift
                    </button>
                </div>
          </form>
      </Modal>
    </div>
  );
};

export default Schedule;