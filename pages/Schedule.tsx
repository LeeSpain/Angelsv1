import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save } from 'lucide-react';
import Modal from '../components/Modal';

// Simplified Shift interface for grid display
interface GridShift {
    day: number;
    time: string;
    client: string;
    staff: string;
    type: 'Visit' | 'Live-in' | 'Night';
}

const Schedule: React.FC = () => {
  const days = ['Mon 12', 'Tue 13', 'Wed 14', 'Thu 15', 'Fri 16', 'Sat 17', 'Sun 18'];
  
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-800">Weekly Roster</h1>
        <div className="flex items-center space-x-4">
            <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
                <button className="p-1 hover:bg-gray-100 rounded-md"><ChevronLeft size={20} className="text-gray-500" /></button>
                <span className="mx-4 text-sm font-medium text-gray-700">Aug 12 - Aug 18</span>
                <button className="p-1 hover:bg-gray-100 rounded-md"><ChevronRight size={20} className="text-gray-500" /></button>
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm flex items-center"
            >
                <Plus size={16} className="mr-2" /> Add Shift
            </button>
            <button className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:bg-slate-900 transition-colors">Publish</button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl flex-1 overflow-hidden flex flex-col shadow-sm">
        {/* Header Row */}
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {days.map((day, i) => (
            <div key={i} className="py-3 text-center text-sm font-semibold text-gray-600 border-r border-gray-200 last:border-r-0">
              {day}
            </div>
          ))}
        </div>

        {/* Grid Body */}
        <div className="grid grid-cols-7 flex-1 divide-x divide-gray-200 bg-white overflow-y-auto">
            {days.map((_, dayIndex) => (
                <div key={dayIndex} className="p-2 space-y-2 relative min-h-[400px]">
                    {shifts
                        .filter(s => s.day === dayIndex)
                        .map((shift, i) => (
                            <div key={i} className={`
                                p-3 rounded-lg border text-left cursor-pointer transition-all hover:shadow-md group animate-in zoom-in-95 duration-200
                                ${shift.type === 'Night' ? 'bg-slate-800 border-slate-700 text-slate-100' : 
                                  shift.type === 'Live-in' ? 'bg-purple-50 border-purple-100' : 'bg-white border-blue-100 shadow-sm'}
                            `}>
                                <div className="flex items-center text-xs font-semibold mb-1">
                                    <Clock size={12} className="mr-1 opacity-70" />
                                    {shift.time}
                                </div>
                                <div className="font-bold text-sm truncate">{shift.client}</div>
                                <div className={`text-xs mt-1 truncate ${shift.type === 'Night' ? 'text-slate-400' : 'text-gray-500'}`}>
                                    {shift.staff}
                                </div>
                                <div className="mt-2 flex items-center text-[10px] opacity-70">
                                    <MapPin size={10} className="mr-1" />
                                    <span>Marbella</span>
                                </div>
                            </div>
                        ))
                    }
                    {/* Empty State Placeholder for visual balance */}
                    {shifts.filter(s => s.day === dayIndex).length === 0 && (
                         <div className="h-full w-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => { setNewShift({...newShift, day: dayIndex}); setIsModalOpen(true); }}
                                className="p-2 rounded-full bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-500"
                            >
                                <Plus size={20} />
                            </button>
                         </div>
                    )}
                </div>
            ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New Shift">
          <form onSubmit={handleAddShift} className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
                       <select 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newShift.day}
                            onChange={e => setNewShift({...newShift, day: parseInt(e.target.value)})}
                       >
                           {days.map((d, i) => <option key={i} value={i}>{d}</option>)}
                       </select>
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">Shift Type</label>
                       <select 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newShift.startTime}
                            onChange={e => setNewShift({...newShift, startTime: e.target.value})}
                       />
                   </div>
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                       <input 
                            type="time" 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newShift.endTime}
                            onChange={e => setNewShift({...newShift, endTime: e.target.value})}
                       />
                   </div>
               </div>
               <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                   <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center"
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