import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Phone, HeartHandshake, Navigation, Sun, CheckCircle,
  Globe, Stethoscope, Shield, Map as MapIcon, Home, Bed, 
  ShieldCheck, Users, Star, ArrowRight, Activity, Check
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';

const RegionCostaBlanca: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const [activeZone, setActiveZone] = useState<string | null>('Alicante');
  const [scrolled, setScrolled] = useState(false);
  const [visuals, setVisuals] = useState<any>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    
    api.settings.get().then(setVisuals);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const coverageZones = [
    { 
      id: 'Alicante', 
      name: 'Alicante Metro', 
      areas: 'City Center, San Juan, El Campello', 
      details: 'Our central Alicante team provides urban nursing support and coordination with General Hospital of Alicante.',
      coords: { x: 500, y: 350 }, 
      radius: 70
    },
    { 
      id: 'Benidorm', 
      name: 'Marina Baixa', 
      areas: 'Benidorm, Altea, Villajoyosa', 
      details: 'Specialized in post-operative recovery and international holiday dialysis support for visitors and residents.',
      coords: { x: 650, y: 200 }, 
      radius: 60
    },
    { 
      id: 'Torrevieja', 
      name: 'Vega Baja Coast', 
      areas: 'Torrevieja, Orihuela Costa, Guardamar', 
      details: 'High-density coverage for expat communities. Specialized in long-term senior care and mobility assistance.',
      coords: { x: 350, y: 450 }, 
      radius: 65
    },
    { 
      id: 'Javea', 
      name: 'Marina Alta', 
      areas: 'Jávea, Dénia, Moraira', 
      details: 'Premium home nursing services for private villas and secluded coastal residences in the northern province.',
      coords: { x: 800, y: 100 }, 
      radius: 55
    }
  ];

  const heroBg = visuals?.region_blanca_bg || visuals?.site_hero_bg || "https://images.unsplash.com/photo-1544910403-1a48c48a7b68?auto=format&fit=crop&q=80&w=1200";
  const portraitImg = visuals?.region_blanca_portrait || visuals?.site_hero_secondary || "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=1000";

  return (
    <div className="min-h-screen bg-white font-sans text-slate-950 selection:bg-rose-100">
      {/* BRAND NAV */}
      <nav className={`fixed top-0 left-0 right-0 z-[500] transition-all duration-500 ease-in-out ${scrolled ? "bg-white/95 backdrop-blur-md shadow-xl py-3" : "bg-transparent py-6"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3 group shrink-0 relative z-[510]">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col text-left">
                <span className={`text-xl font-bold tracking-tight leading-none ${scrolled ? "text-slate-900" : "text-white"}`}>Angels</span>
                <span className={`text-xl font-light leading-none ${scrolled ? "text-red-600" : "text-red-200"}`}>Nursing</span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? "text-slate-600" : "text-white/90"}`}>Main Portal</Link>
              <div className={`flex p-0.5 rounded-lg border transition-colors ${scrolled ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'en' ? (scrolled ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/10 text-white shadow-sm') : (scrolled ? 'text-slate-400 hover:text-slate-600' : 'text-white/40 hover:text-white')}`}>EN</button>
                <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'es' ? (scrolled ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/10 text-white shadow-sm') : (scrolled ? 'text-slate-400 hover:text-slate-600' : 'text-white/40 hover:text-white')}`}>ES</button>
              </div>
              <Link to="/auth" className={`px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${scrolled ? "bg-slate-100 text-slate-800 hover:bg-slate-200" : "bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white hover:text-red-600"}`}>{t('landing.nav.login')}</Link>
              <Link to="/appointment-request" className="px-5 py-2.5 bg-red-600 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white shadow-lg hover:bg-red-700 transition-all active:scale-95">Request Visit</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* REGIONAL HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-slate-950">
        <div className="absolute inset-0 z-0">
          <img src={heroBg} className="w-full h-full object-cover opacity-40 transition-opacity duration-1000" alt="Costa Blanca" />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-950/40 to-blue-900/20" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="text-center lg:text-left space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-blue-200 text-[10px] font-bold uppercase tracking-[0.3em]">
                <Sun className="w-4 h-4 text-amber-400" /> Alicante Province Regional Operations
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold text-white leading-[0.95] tracking-tight">
                Elite Care, <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300 italic font-serif font-normal">Costa Blanca.</span>
              </h1>
              <p className="text-xl text-slate-100 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">Licensed clinical nursing for international residents across the northern and southern Costa Blanca regions.</p>
              <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start">
                <a href="tel:+34965000000" className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all active:scale-95">Contact Local Team <Phone size={20} /></a>
              </div>
            </div>
            <div className="hidden lg:block animate-in zoom-in duration-1000 relative">
              <div className="relative rounded-[4rem] overflow-hidden shadow-3xl border-[12px] border-white/10 ring-1 ring-slate-100/10 bg-slate-900 backdrop-blur-2xl">
                <img src={heroBg} className="w-full h-[600px] object-cover object-center opacity-80" alt="Alicante Coastline" />
                <div className="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[3rem] shadow-2xl animate-float pointer-events-none z-20">
                  <div className="flex items-center gap-6 text-white">
                    <div className="w-16 h-16 rounded-3xl bg-blue-600 flex items-center justify-center shadow-xl shrink-0"><MapIcon size={32} /></div>
                    <div className="text-left"><div className="font-bold text-2xl tracking-tight leading-none mb-1">Local Presence</div><div className="text-xs text-white/70 font-bold uppercase tracking-[0.2em]">Nursing Alicante Province</div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLINICAL SERVICE MODEL */}
      <section className="py-32 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center mb-20">
              <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">The Angels Model</span>
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 tracking-tight">At-Home Clinical Standard</h2>
              <p className="text-slate-500 font-medium max-w-2xl mx-auto">How we deliver registered nursing support across the Costa Blanca coastal communities.</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Home, title: 'Home Visit Care', color: 'bg-rose-50 text-rose-600', desc: 'No travel needed. Our clinical team visits you at your villa or apartment with full medical equipment.' },
                { icon: Bed, title: 'Hospital Discharge', color: 'bg-blue-50 text-blue-600', desc: 'Liaison with Alicante and Benidorm hospitals for a safe transition to home-based recovery.' },
                { icon: Stethoscope, title: 'Registered Pros', color: 'bg-emerald-50 text-emerald-600', desc: 'Staffed by RGNs registered with the Alicante College of Nursing (COENV).' }
              ].map((item, i) => (
                <div key={i} className="group text-left bg-slate-50 rounded-[3rem] p-12 border border-slate-100 hover:shadow-2xl hover:bg-white hover:-translate-y-2 transition-all duration-500">
                   <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform`}><item.icon size={32} /></div>
                   <h4 className="font-bold text-2xl text-slate-900 mb-4 tracking-tight">{item.title}</h4>
                   <p className="text-slate-500 text-sm leading-relaxed font-medium">{item.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* GEOGRAPHIC COVERAGE */}
      <section className="py-24 lg:py-40 bg-slate-950 rounded-[4rem] lg:rounded-[6rem] mx-4 lg:mx-10 overflow-hidden relative text-white shadow-3xl">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`, backgroundSize: '80px 80px' }}></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
           <div className="flex flex-col lg:flex-row justify-between items-end mb-20 gap-8">
             <div className="text-left space-y-4">
               <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 border border-white/20 rounded-full text-[10px] font-bold text-rose-400 uppercase tracking-widest"><Globe size={12} className="animate-pulse" /> Province of Alicante Range</div>
               <h2 className="font-serif text-5xl lg:text-8xl tracking-tighter">Mobile Coverage.</h2>
               <p className="text-slate-400 max-w-xl font-medium text-lg">Daily visit routes serving Jávea to the north and Torrevieja to the south.</p>
             </div>
             <button className="bg-red-600 hover:bg-white hover:text-red-600 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all shadow-2xl active:scale-95">View Local Rates</button>
           </div>
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-4 space-y-4 order-2 lg:order-1">
                 {coverageZones.map(zone => (
                    <button key={zone.id} onClick={() => setActiveZone(zone.id)} className={`group w-full p-8 rounded-[2.5rem] border-2 text-left transition-all duration-500 relative overflow-hidden ${activeZone === zone.id ? 'bg-blue-600 border-blue-600 shadow-2xl -translate-x-2' : 'bg-white/5 border-white/10 hover:border-white/20'}`}>
                       <div className="flex justify-between items-center relative z-10"><span className="font-bold text-xl">{zone.name}</span><Navigation size={16} className={activeZone === zone.id ? 'opacity-100' : 'opacity-20'} /></div>
                       <p className={`text-[10px] uppercase font-bold mt-2 tracking-widest ${activeZone === zone.id ? 'text-blue-100' : 'text-slate-500'}`}>{zone.areas}</p>
                    </button>
                 ))}
              </div>
              <div className="lg:col-span-8 relative aspect-[16/10] bg-slate-900 rounded-[4rem] border border-white/10 overflow-hidden shadow-2xl order-1 lg:order-2 group">
                 <div className="absolute inset-0 p-12 flex items-center justify-center">
                    <svg viewBox="0 0 1000 500" className="w-full h-full drop-shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                       <path d="M0,500 L1000,500 L1000,0 C900,100 800,150 600,250 C400,350 200,450 0,480 Z" fill="#1e3a8a" opacity="0.9" />
                       <path d="M0,0 L1000,0 L1000,0 C900,100 800,150 600,250 C400,350 200,450 0,480 L0,0 Z" fill="#0f172a" />
                       {coverageZones.map((zone) => (
                          <g key={zone.id} onClick={() => setActiveZone(zone.id)} className="cursor-pointer">
                             <circle cx={zone.coords.x} cy={zone.coords.y} r={activeZone === zone.id ? zone.radius * 1.5 : 0} fill="#3b82f6" opacity="0.2" className="transition-all duration-700" />
                             <circle cx={zone.coords.x} cy={zone.coords.y} r="12" fill={activeZone === zone.id ? "#3b82f6" : "#334155"} stroke="#ffffff" strokeWidth="2" className="transition-colors duration-300" />
                          </g>
                       ))}
                    </svg>
                 </div>
                 {activeZone && (
                    <div className="absolute bottom-10 right-10 left-10 lg:left-auto lg:w-80 bg-white rounded-[3rem] p-10 text-slate-950 shadow-3xl animate-in slide-in-from-bottom-5 duration-500">
                       <div className="flex items-center gap-3 mb-4"><div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600"><MapIcon size={20} /></div><h4 className="font-bold text-2xl tracking-tighter text-slate-900">Zone Log</h4></div>
                       <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium italic">"{coverageZones.find(t => t.id === activeZone)?.details}"</p>
                       <div className="flex items-center gap-2 py-4 border-t border-slate-100"><ShieldCheck size={16} className="text-emerald-500" /><span className="text-[10px] font-black uppercase tracking-widest text-slate-700">Daily Routes Active</span></div>
                    </div>
                 )}
              </div>
           </div>
        </div>
      </section>

      {/* LEADERSHIP PORTRAIT */}
      <section className="py-32 lg:py-48 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
           <div className="space-y-10 order-2 lg:order-1 animate-in fade-in slide-in-from-left duration-700">
              <span className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.4em]">Regional Direction</span>
              <h3 className="font-serif text-6xl lg:text-8xl text-slate-950 leading-[0.95] tracking-tight">Meet <br/> <span className="italic text-slate-400 font-serif font-normal text-5xl lg:text-7xl">Nicola Wakeman.</span></h3>
              <p className="text-lg text-slate-500 leading-relaxed font-medium max-w-lg">Managing our Costa Blanca operations, Nicola brings a decade of leadership in Spanish community nursing, ensuring every patient receives elite clinical advocacy.</p>
              <div className="space-y-4">
                {['Alicante College of Nursing Member', 'Critical Care Background', 'Expert in Cross-Border Clinical Liaison'].map((txt, i) => (
                  <div key={i} className="flex items-center gap-3 text-slate-800 text-sm font-bold uppercase tracking-wide"><div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><Check size={12} strokeWidth={4}/></div>{txt}</div>
                ))}
              </div>
              <Link to="/appointment-request" className="inline-flex items-center justify-center bg-slate-950 text-white px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-2xl active:scale-95">Consult Lead Nurse <ArrowRight size={18} className="ml-3" /></Link>
           </div>
           <div className="relative order-1 lg:order-2 animate-in zoom-in duration-1000">
              <div className="relative rounded-[5rem] overflow-hidden border-[15px] border-slate-50 shadow-3xl h-[800px] w-full bg-slate-100 group">
                 <img src={portraitImg} className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110" style={{ objectPosition: '50% 15%' }} alt="Nicola Wakeman" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none"></div>
                 <div className="absolute bottom-12 left-12 right-12 bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[3rem] shadow-2xl"><div className="font-bold text-3xl mb-1 text-white tracking-tight">Nicola Wakeman, RGN</div><div className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em]">Lead Nurse • Costa Blanca Operations</div></div>
              </div>
           </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white py-24 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-4"><div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg"><HeartHandshake className="text-white w-7 h-7" /></div><div className="text-left"><span className="text-2xl font-bold text-slate-900 block leading-none">Angels Nursing</span><span className="text-xs font-bold text-red-600 uppercase tracking-widest">Agency SL</span></div></div>
          <div className="flex flex-col md:items-end gap-2 text-center md:text-right"><p className="text-slate-400 text-[10px] tracking-[0.2em] uppercase">© 2026 Angels Nursing Agency SL. Alicante. Spain.</p><p className="text-slate-300 text-[9px] tracking-widest uppercase">Registered Health Provider: Generalitat Valenciana</p></div>
        </div>
      </footer>
    </div>
  );
};

export default RegionCostaBlanca;