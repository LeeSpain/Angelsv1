
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, ArrowLeft, HeartHandshake, 
  ChevronRight, Navigation, Sun, CheckCircle,
  Compass, Activity, Globe, 
  Stethoscope, Shield, Mountain, Waves,
  Map as MapIcon, Home, Bed
} from 'lucide-react';

const RegionCostaDelSol: React.FC = () => {
  const [activeZone, setActiveZone] = useState<string | null>('Marbella');

  // Representing service zones for home visits, not physical offices
  const coverageZones = [
    { 
      id: 'Estepona', 
      name: 'Western Coastline', 
      areas: 'Estepona, Casares, New Golden Mile', 
      details: 'Our western team provides daily clinical visits to private villas and residential communities from Sotogrande to Guadalmina.',
      coords: { x: 150, y: 400 }, 
      radius: 50
    },
    { 
      id: 'Marbella', 
      name: 'Central Marbella', 
      areas: 'Puerto Banús, Sierra Blanca, Elviria', 
      details: 'Full clinical coverage for the central coast. Specialized in complex home nursing and post-operative recovery support.',
      coords: { x: 380, y: 320 }, 
      radius: 80
    },
    { 
      id: 'Fuengirola', 
      name: 'Mijas & Fuengirola', 
      areas: 'Calahonda, Mijas Costa, Benalmádena', 
      details: 'Established home visit routes for long-term senior support and palliative care management in residential zones.',
      coords: { x: 620, y: 220 }, 
      radius: 60
    },
    { 
      id: 'Malaga', 
      name: 'Málaga Metro', 
      areas: 'City Center, El Limonar, Guadalmar', 
      details: 'Urban nursing support for clients in Málaga city. Coordination with local hospitals for seamless home discharge.',
      coords: { x: 880, y: 120 }, 
      radius: 70
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-950 selection:bg-rose-100">
      
      {/* LOCAL NAV */}
      <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <ArrowLeft size={18} className="text-slate-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold text-[10px] uppercase tracking-[0.2em] text-slate-500">Main Portal</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center shadow-lg shadow-rose-500/20">
              <HeartHandshake className="text-white w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-lg text-slate-900">Angels <span className="text-rose-600">Costa del Sol</span></span>
          </div>
          <Link to="/appointment-request" className="bg-slate-950 text-white px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-rose-600 transition-all active:scale-95 shadow-lg">
            Request Visit
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-52 lg:pb-32 overflow-hidden bg-slate-50/50">
        <div className="absolute top-0 right-0 w-full lg:w-1/2 h-full bg-slate-100 -z-10 rounded-bl-[10rem] lg:rounded-bl-[20rem]"></div>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left duration-1000">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-rose-50 rounded-full border border-rose-100">
              <Sun size={14} className="text-rose-600" />
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-[0.3em]">Nursing Visits Across the Coast</span>
            </div>
            <h1 className="font-serif text-6xl md:text-8xl text-slate-950 leading-[0.9] tracking-tighter">
              Private Nursing <br/>
              <span className="italic font-normal text-slate-400 font-serif">delivered to your</span> <br/>
              <span className="text-rose-600">Private Home.</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-lg leading-relaxed font-medium">
              Hospital-grade care without the hospital stay. Our registered nurses travel to you, from Estepona to Málaga City.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a href="tel:+34952000000" className="flex items-center justify-center bg-rose-600 text-white px-10 py-5 rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-slate-900 transition-all shadow-xl shadow-rose-500/30 group">
                Speak to our Team <Phone size={18} className="ml-3" />
              </a>
            </div>
          </div>
          <div className="relative animate-in zoom-in duration-1000">
             <div className="relative rounded-[4rem] overflow-hidden shadow-3xl border-[12px] border-white h-[600px] group bg-slate-200">
                <img 
                  src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200" 
                  alt="Costa del Sol Private Villa" 
                  className="w-full h-full object-cover transition-transform duration-[5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div>
             </div>
          </div>
        </div>
      </section>

      {/* MOBILE CLINICAL SERVICE MODEL (Explaining how we work) */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <div className="space-y-4">
                 <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                    <Home size={32} />
                 </div>
                 <h4 className="font-bold text-xl text-slate-900">Home Visit Care</h4>
                 <p className="text-slate-500 text-sm leading-relaxed font-medium">No offices to visit. Our nurses come directly to your residence with all necessary clinical equipment.</p>
              </div>
              <div className="space-y-4">
                 <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                    <Bed size={32} />
                 </div>
                 <h4 className="font-bold text-xl text-slate-900">Hospital Discharge</h4>
                 <p className="text-slate-500 text-sm leading-relaxed font-medium">We coordinate your return home from clinical facilities, providing continuous post-op recovery care.</p>
              </div>
              <div className="space-y-4">
                 <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                    <Stethoscope size={32} />
                 </div>
                 <h4 className="font-bold text-xl text-slate-900">Registered Pros</h4>
                 <p className="text-slate-500 text-sm leading-relaxed font-medium">Every visit is conducted by a registered, vetted professional with clinical experience in both the UK and Spain.</p>
              </div>
           </div>
        </div>
      </section>

      {/* GEOGRAPHIC COVERAGE AREA MAP */}
      <section className="py-24 lg:py-40 bg-slate-950 rounded-[4rem] lg:rounded-[10rem] mx-4 lg:mx-10 overflow-hidden relative text-white shadow-3xl">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`, backgroundSize: '80px 80px' }}></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
           <div className="text-center space-y-4 mb-20">
             <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-[10px] font-bold text-rose-400 uppercase tracking-widest">
               <Globe size={12} className="animate-pulse" /> Province of Málaga Geographic Range
             </div>
             <h2 className="font-serif text-5xl lg:text-7xl tracking-tighter">Mobile Coverage.</h2>
             <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">We provide clinical care at home across the entire Costa del Sol region.</p>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* COVERAGE LIST */}
              <div className="lg:col-span-4 space-y-3 order-2 lg:order-1">
                 {coverageZones.map(zone => (
                    <button 
                      key={zone.id} 
                      onClick={() => setActiveZone(zone.id)}
                      className={`group w-full p-6 rounded-3xl border-2 text-left transition-all duration-500 relative overflow-hidden ${activeZone === zone.id ? 'bg-rose-600 border-rose-600 shadow-2xl -translate-x-2' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                    >
                       <div className="flex justify-between items-center relative z-10">
                          <span className="font-bold text-lg">{zone.name}</span>
                          <Navigation size={16} className={activeZone === zone.id ? 'opacity-100' : 'opacity-20'} />
                       </div>
                       <p className={`text-[10px] uppercase font-bold mt-1 tracking-widest ${activeZone === zone.id ? 'text-rose-100' : 'text-slate-500'}`}>{zone.areas}</p>
                    </button>
                 ))}
                 
                 <div className="pt-8 border-t border-white/5 mt-6 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                       <Waves size={14} className="text-blue-500" /> Mediterranean Sea
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                       <Mountain size={14} className="text-slate-400" /> Regional Range
                    </div>
                 </div>
              </div>

              {/* REAL GEOGRAPHIC CONTOUR SVG */}
              <div className="lg:col-span-8 relative aspect-[16/10] bg-slate-900 rounded-[4rem] border border-white/20 overflow-hidden shadow-2xl order-1 lg:order-2">
                 
                 {/* Map Overlays */}
                 <div className="absolute top-10 left-10 z-30 pointer-events-none">
                    <div className="text-[10px] font-mono text-rose-500 font-bold tracking-widest uppercase mb-1 flex items-center gap-2">
                        <Activity size={10} className="animate-pulse" /> Operational Coverage_Active
                    </div>
                    <div className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">Málaga Province • Scheduled Visit Routes</div>
                 </div>

                 {/* GEOGRAPHIC CONTOUR SVG - ACCURATE COASTLINE */}
                 <div className="absolute inset-0 p-12 flex items-center justify-center">
                    <svg viewBox="0 0 1000 500" className="w-full h-full drop-shadow-[0_0_30px_rgba(30,64,175,0.3)]">
                       {/* The Sea (Vibrant Deep Mediterranean Blue) */}
                       <path 
                          d="M0,500 L1000,500 L1000,0 C850,120 700,200 500,300 C300,400 100,440 0,480 Z" 
                          fill="#1e3a8a" 
                          opacity="0.95"
                       />
                       
                       {/* The Land Mass (Slate Dark) */}
                       <path 
                          d="M0,0 L1000,0 L1000,0 C850,120 700,200 500,300 C300,400 100,440 0,480 L0,0 Z" 
                          fill="#0f172a" 
                       />

                       {/* The Glowing Coastline */}
                       <path 
                          d="M0,480 C100,440 300,400 500,300 C700,200 850,120 1000,0" 
                          fill="none" 
                          stroke="#ffffff" 
                          strokeWidth="5" 
                          strokeOpacity="0.6"
                       />

                       {/* Coverage Area Markers */}
                       {coverageZones.map((zone) => (
                          <g key={zone.id} onClick={() => setActiveZone(zone.id)} className="cursor-pointer group/node">
                             {/* Service Glow Area */}
                             <circle 
                                cx={zone.coords.x} 
                                cy={zone.coords.y} 
                                r={activeZone === zone.id ? zone.radius * 1.5 : 0} 
                                fill="#e11d48" 
                                opacity="0.2"
                                className="transition-all duration-700"
                             />
                             {/* Node Core */}
                             <circle 
                                cx={zone.coords.x} 
                                cy={zone.coords.y} 
                                r="12" 
                                fill={activeZone === zone.id ? "#e11d48" : "#334155"} 
                                stroke="#ffffff"
                                strokeWidth="2"
                                className="transition-colors duration-300"
                             />
                             {/* Label */}
                             <text 
                                x={zone.coords.x} 
                                y={zone.coords.y + 45} 
                                fill={activeZone === zone.id ? "white" : "rgba(255,255,255,0.4)"} 
                                fontSize="16" 
                                fontWeight="800" 
                                textAnchor="middle" 
                                className="uppercase tracking-[0.1em] pointer-events-none transition-colors drop-shadow-md font-sans"
                             >
                                {zone.name}
                             </text>
                          </g>
                       ))}
                    </svg>
                 </div>

                 {/* Zone Detail Info */}
                 {activeZone && (
                    <div className="absolute bottom-10 right-10 left-10 lg:left-auto lg:w-80 bg-white rounded-[3rem] p-8 text-slate-950 shadow-3xl animate-in slide-in-from-bottom-5 duration-500">
                       <div className="flex items-center gap-3 mb-2">
                           <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center text-rose-600">
                               <MapIcon size={18} />
                           </div>
                           <h4 className="font-bold text-2xl tracking-tight text-slate-900">Visit Team</h4>
                       </div>
                       <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium italic">"{coverageZones.find(t => t.id === activeZone)?.details}"</p>
                       <div className="flex items-center gap-2 py-3 border-t border-slate-100">
                          <CheckCircle size={16} className="text-emerald-500" />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-700">Home Nursing Active</span>
                       </div>
                    </div>
                 )}
              </div>
           </div>
        </div>
      </section>

      {/* LEADERSHIP - CORRECTED BEAUTIFUL CLINICAL BLONDE NURSE */}
      <section className="py-24 lg:py-40 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
           <div className="space-y-8">
              <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Clinical Direction</span>
              <h3 className="font-serif text-5xl lg:text-7xl text-slate-950 leading-tight">Meet <br/> <span className="italic text-slate-400 font-serif">Debra Smith.</span></h3>
              <p className="text-slate-500 text-lg leading-relaxed font-medium">
                Our Costa del Sol operations are led by Debra Smith, RGN. With over 20 years of experience in senior nursing, she oversees a clinical team dedicated to delivering hospital-grade care within the privacy and comfort of our clients' homes.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-700 text-sm font-bold"><CheckCircle size={18} className="text-emerald-500"/> Málaga College of Nursing Registered</div>
                <div className="flex items-center gap-3 text-slate-700 text-sm font-bold"><CheckCircle size={18} className="text-emerald-500"/> Specialist in Complex Home Nursing</div>
                <div className="flex items-center gap-3 text-slate-700 text-sm font-bold"><CheckCircle size={18} className="text-emerald-500"/> Direct Clinical Advocacy for Families</div>
              </div>
              <Link to="/appointment-request" className="inline-flex items-center justify-center bg-slate-950 text-white px-10 py-5 rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl">
                Consult Lead Nurse <ChevronRight size={18} className="ml-2" />
              </Link>
           </div>
           <div className="relative group">
              {/* PROFESSIONALLY CROPPED BLONDE NURSE PORTRAIT */}
              <div className="relative rounded-[5rem] overflow-hidden border-[15px] border-slate-50 shadow-2xl h-[750px] w-full bg-slate-100">
                 <img 
                    src="https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=1000" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    style={{ objectPosition: '50% 10%' }} 
                    alt="Debra Smith - Registered Lead Nurse" 
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent"></div>
                 <div className="absolute bottom-12 left-12 text-white">
                    <div className="font-bold text-2xl mb-1 text-white">Debra Smith, RGN</div>
                    <div className="text-rose-400 text-xs font-bold uppercase tracking-[0.2em]">Clinical Director • Costa del Sol</div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 border-t border-slate-100 bg-slate-50/50">
         <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
            <div className="space-y-4">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white shadow-md">
                     <HeartHandshake size={16} />
                  </div>
                  <span className="font-serif font-bold text-xl tracking-tight text-slate-900">Angels Nursing</span>
               </div>
               <p className="text-sm text-slate-400 max-w-xs leading-relaxed font-medium">Providing hospital-grade nursing care across Spain's coastlines since 2015.</p>
            </div>
            <div className="space-y-4">
               <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Headquarters</h4>
               <p className="text-sm text-slate-500 font-medium">
                  Nueva Andalucia, Marbella<br/>
                  Málaga, Spain
               </p>
            </div>
            <div className="space-y-4">
               <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Legal</h4>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-relaxed">
                  © 2025 Angels Nursing Agency SL<br/>
                  Registered with Junta de Andalucía<br/>
                  CIF: B-12345678
               </p>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default RegionCostaDelSol;
