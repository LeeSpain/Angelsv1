
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Clock, 
  Shield, 
  MapPin, 
  Phone, 
  ChevronRight, 
  Star, 
  Users, 
  Home, 
  Stethoscope,
  Sun,
  CheckCircle2,
  ArrowRight,
  Menu,
  X,
  Euro,
  Calendar,
  GraduationCap,
  HeartHandshake,
  FileCheck,
  Award,
  Zap,
  ShieldCheck
} from 'lucide-react';

interface ServiceDetail {
  icon: any;
  title: string;
  description: string;
  longDescription: string;
  color: string;
  benefits: string[];
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Precise scroll helper to avoid routing "cannot connect" errors
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const services: ServiceDetail[] = [
    {
      icon: Home,
      title: 'Home Care Visits',
      description: 'Regular visits from qualified carers to help with daily activities, personal care, and companionship.',
      longDescription: 'Our Home Care Visits are designed to support independence while providing the necessary assistance for a safe and comfortable life at home. We focus on maintaining your dignity and routine through personalized care plans that adapt to your evolving needs.',
      benefits: [
        'Personal hygiene and dressing assistance',
        'Meal preparation and nutritional support',
        'Light domestic duties and organization',
        'Companionship and mental well-being checks',
        'Medication reminders and prompts'
      ],
      color: 'bg-rose-50 text-rose-600'
    },
    {
      icon: Stethoscope,
      title: 'Nursing Care',
      description: 'Professional nursing services including medication management, wound care, and health monitoring.',
      longDescription: 'Clinical excellence delivered in the privacy of your residence. Our Registered Nurses coordinate with your GP or hospital specialists to manage complex medical needs, preventing unnecessary hospital readmissions and ensuring professional oversight.',
      benefits: [
        'Post-operative recovery management',
        'Complex wound dressing and care',
        'Catheter and stoma management',
        'Vital sign monitoring and clinical reporting',
        'Palliative and end-of-life clinical support'
      ],
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      icon: Clock,
      title: 'Night Care',
      description: '24-hour peace of mind with overnight carers ensuring safety and assistance through the night.',
      longDescription: 'Night-time can often be the most challenging period for those with care needs. We offer both "Sleeping Nights" for reassurance and "Waking Nights" for active clinical monitoring, ensuring safety and comfort until the morning.',
      benefits: [
        'Assistance with evening and morning routines',
        'Toileting and incontinence support',
        'Safety monitoring for dementia/wandering',
        'Pain management during night hours',
        'Respite for family members'
      ],
      color: 'bg-amber-50 text-amber-600'
    },
    {
      icon: Heart,
      title: 'Live-in Care',
      description: 'Dedicated live-in carers providing round-the-clock support in the comfort of home.',
      longDescription: 'The premier alternative to a nursing home. A dedicated professional resides within your home, providing 24/7 support while fostering a deep, trusting relationship that significantly improves quality of life and health outcomes.',
      benefits: [
        'Consistent one-to-one care and attention',
        'Total flexibility in daily scheduling',
        'Ability to stay in familiar surroundings',
        'Full household and lifestyle management',
        'Enhanced safety and fall prevention'
      ],
      color: 'bg-sky-50 text-sky-600'
    }
  ];

  const regions = [
    { name: 'Costa del Sol', cities: 'Marbella, Málaga, Estepona, Fuengirola', path: '/regions/costa-del-sol' },
    { name: 'Costa Blanca', cities: 'Alicante, Benidorm, Torrevieja, Javea', path: '#' },
    { name: 'Costa Almería', cities: 'Almería, Mojácar, Roquetas de Mar', path: '#' },
    { name: 'Costa Cálida', cities: 'Murcia, Cartagena, Mar Menor', path: '#' }
  ];

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {/* Navigation - HIGH Z-INDEX AND BUTTON SCROLLS */}
      <nav className={`fixed top-0 left-0 right-0 z-[500] transition-all duration-500 ease-in-out ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-xl py-3' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group shrink-0 relative z-[510]">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col text-left">
                <span className={`text-xl font-bold tracking-tight leading-none ${scrolled ? 'text-slate-900' : 'text-white'}`}>
                  Angels
                </span>
                <span className={`text-xl font-light leading-none ${scrolled ? 'text-red-600' : 'text-red-200'}`}> Nursing</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button 
                onClick={() => scrollToSection('services')} 
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? 'text-slate-600' : 'text-white/90'}`}
              >
                Services
              </button>
              <button 
                onClick={() => scrollToSection('areas')} 
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? 'text-slate-600' : 'text-white/90'}`}
              >
                Areas
              </button>
              <button 
                onClick={() => scrollToSection('careers')} 
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? 'text-slate-600' : 'text-white/90'}`}
              >
                Careers
              </button>
              <Link to="/auth" className={`px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${scrolled ? 'bg-slate-100 text-slate-800 hover:bg-slate-200' : 'bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white hover:text-red-600'}`}>
                Log in
              </Link>
              <Link to="/appointment-request" className="px-5 py-2.5 bg-red-600 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white shadow-lg hover:bg-red-700 transition-all active:scale-95" style={{ boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)' }}>
                Request Care
              </Link>
            </div>

            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg relative z-[510] transition-transform active:scale-90"
            >
              {mobileMenuOpen ? (
                <X className={scrolled || mobileMenuOpen ? 'text-slate-900' : 'text-white'} size={32} />
              ) : (
                <Menu className={scrolled ? 'text-slate-900' : 'text-white'} size={32} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 w-full h-screen bg-white z-[505] animate-in slide-in-from-top duration-300 overflow-y-auto">
            <div className="flex flex-col h-full px-6 pt-32 pb-10 space-y-8">
              <button onClick={() => scrollToSection('services')} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">Services</button>
              <button onClick={() => scrollToSection('areas')} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">Areas We Cover</button>
              <button onClick={() => scrollToSection('careers')} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">Join Our Team</button>
              
              <div className="pt-8 flex flex-col gap-4 border-t border-slate-100 mt-auto">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="w-full py-5 text-center border border-slate-200 rounded-2xl font-bold uppercase tracking-widest text-sm text-slate-700 shadow-sm">
                  Log in
                </Link>
                <Link to="/appointment-request" onClick={() => setMobileMenuOpen(false)} className="w-full py-5 text-center bg-red-600 rounded-2xl font-bold uppercase tracking-widest text-sm text-white shadow-xl shadow-red-100">
                  Request Care
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-red-950">
          <div className="absolute top-20 left-10 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-20 right-10 w-[30rem] h-[30rem] bg-rose-500/10 rounded-full blur-[150px] pointer-events-none"></div>
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+")` }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            
            {/* Hero Text */}
            <div className="text-center lg:text-left space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-red-200 text-[10px] font-bold uppercase tracking-[0.3em]">
                <Sun className="w-4 h-4 text-amber-400" />
                Elite Healthcare Spain
              </div>
              
              <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold text-white leading-[0.95] tracking-tight">
                Compassionate Care, <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-300 italic font-serif font-normal">
                  Right at Home.
                </span>
              </h1>
              
              <p className="text-xl text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Angels Nursing provides trusted, professional home care services throughout Spain's beautiful coastlines. 
                Whether you need nursing care, daily assistance, or round-the-clock support — we're here for you and your loved ones.
              </p>

              <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start">
                <Link to="/appointment-request" className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all" style={{ boxShadow: '0 20px 40px -10px rgba(225, 29, 72, 0.4)' }}>
                  Request Assessment
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/auth" className="inline-flex items-center justify-center gap-3 px-10 py-5 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white font-bold uppercase tracking-widest text-sm hover:bg-white/10 transition-all">
                  Log in
                </Link>
              </div>

              <div className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-10 text-white/50 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Licensed</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Vetted</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Premium</span>
                </div>
              </div>
            </div>

            {/* Hero Image - VERIFIED MEDITERRANEAN VILLA CARE SCENE */}
            <div className="hidden lg:block animate-in zoom-in duration-1000 relative">
              <div className="relative group">
                <div className="absolute -inset-4 bg-red-500/10 rounded-[4rem] blur-3xl opacity-50 pointer-events-none"></div>
                <div className="relative rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-[12px] border-white ring-1 ring-slate-100/10 bg-slate-200 min-h-[650px]">
                  <img 
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200" 
                    alt="Professional Nursing in Mediterranean Villa Garden" 
                    className="w-full h-[650px] object-cover object-center transition-transform duration-[4s] group-hover:scale-105 block"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none"></div>
                  
                  {/* Quality Badge Overlay */}
                  <div className="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[3rem] shadow-2xl animate-float pointer-events-none">
                    <div className="flex items-center gap-6 text-white">
                      <div className="w-16 h-16 rounded-3xl bg-red-600 flex items-center justify-center shadow-xl shrink-0">
                        <HeartHandshake size={32} />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-2xl tracking-tight leading-none mb-1">Elite Standard Care</div>
                        <div className="text-xs text-white/70 font-bold uppercase tracking-[0.2em]">Private Assessment Garden Visits</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 bg-slate-50 relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
              Our Expertise
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
              Clinical Excellence & Care
            </h2>
            <p className="text-slate-500 font-medium">Click on any service to learn more about our specialized support.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <button 
                key={index}
                onClick={() => setSelectedService(service)}
                className="group text-left bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 hover:shadow-2xl hover:border-red-100 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
              >
                <div className={`w-16 h-16 ${service.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-sm`}>
                  <service.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight group-hover:text-red-600 transition-colors">{service.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm font-medium mb-6">{service.description}</p>
                <div className="flex items-center text-xs font-bold text-red-500 uppercase tracking-widest">
                  Learn More <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 sm:p-6 md:p-8 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setSelectedService(null)}></div>
          <div className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <button onClick={() => setSelectedService(null)} className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-red-50 hover:text-red-500 transition-all z-10">
              <X size={20} />
            </button>
            <div className="p-8 sm:p-12">
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-14 h-14 ${selectedService.color} rounded-2xl flex items-center justify-center shadow-sm shrink-0`}>
                  <selectedService.icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{selectedService.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Clinical Standard Certified</span>
                  </div>
                </div>
              </div>
              <div className="space-y-8">
                <p className="text-slate-600 leading-relaxed font-medium">{selectedService.longDescription}</p>
                <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-100">
                  <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Zap size={14} className="text-amber-500" /> Key Features & Benefits
                  </h4>
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                    {selectedService.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600 font-medium">
                        <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link to="/appointment-request" className="flex-1 bg-red-600 text-white text-center py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-900 transition-all shadow-xl shadow-red-100">
                    Request this Service
                  </Link>
                  <button onClick={() => setSelectedService(null)} className="flex-1 bg-white border border-slate-200 text-slate-600 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-50 transition-all">
                    Back to Services
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Areas Section */}
      <section id="areas" className="py-32 bg-gradient-to-br from-slate-950 to-slate-900 text-white rounded-[4rem] lg:rounded-[6rem] mx-4 sm:mx-10 mb-24 overflow-hidden relative shadow-2xl scroll-mt-24">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none"><MapPin size={400} /></div>
        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-10 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-20 gap-8 text-left">
            <div className="max-w-2xl">
              <span className="inline-block px-4 py-1.5 bg-white/10 text-red-300 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                Geography
              </span>
              <h2 className="text-5xl sm:text-6xl font-bold tracking-tighter mb-4">
                Spanish Coastal Presence.
              </h2>
              <p className="text-xl text-slate-400 font-medium">
                Professional home care across Spain's stunning southern coastlines.
              </p>
            </div>
            <Link to="/appointment-request" className="bg-red-600 hover:bg-white hover:text-red-600 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all shadow-2xl">
              Check Availability
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {regions.map((region, index) => (
              <Link 
                key={index}
                to={region.path}
                className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-10 hover:bg-white/10 hover:border-red-500/50 transition-all duration-500 text-left"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <MapPin className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3 tracking-tight">{region.name}</h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">{region.cities}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recruitment Section */}
      <section id="careers" className="py-32 bg-white relative overflow-hidden scroll-mt-24">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none"><HeartHandshake size={400} className="text-red-600" /></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="bg-slate-950 rounded-[4rem] p-10 md:p-20 text-white shadow-3xl">
             <div className="grid lg:grid-cols-2 gap-20 items-center">
                <div className="space-y-8 text-left">
                   <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-600 rounded-full text-[10px] font-bold uppercase tracking-widest">Work With Angels</div>
                   <h2 className="text-5xl md:text-6xl font-serif font-bold leading-[1.1] tracking-tight">Build an Elite <br/> <span className="text-red-500">Nursing Career.</span></h2>
                   <p className="text-slate-400 text-lg leading-relaxed max-w-md">Are you a registered nurse or experienced carer in Spain? We offer competitive pay, legal Spanish contracts, and a clinical environment.</p>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                      <div className="flex items-center gap-4"><div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0"><Euro size={20}/></div><span className="font-bold text-[10px] uppercase tracking-widest">High Rates</span></div>
                      <div className="flex items-center gap-4"><div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0"><Shield size={20}/></div><span className="font-bold text-[10px] uppercase tracking-widest">Full Legal</span></div>
                      <div className="flex items-center gap-4"><div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0"><Calendar size={20}/></div><span className="font-bold text-[10px] uppercase tracking-widest">Flexible</span></div>
                      <div className="flex items-center gap-4"><div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0"><GraduationCap size={20}/></div><span className="font-bold text-[10px] uppercase tracking-widest">Training</span></div>
                   </div>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-10 md:p-14 space-y-10 text-left">
                   <div className="space-y-3">
                      <h3 className="text-3xl font-bold">Apply Today</h3>
                      <p className="text-slate-400 text-sm">Start your clinical vetting process online.</p>
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/10"><div className="bg-red-600 p-3 rounded-xl text-white"><FileCheck size={24}/></div><div><p className="font-bold text-sm">Fast-Track Vetting</p><p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Digital processing</p></div></div>
                      <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/10"><div className="bg-blue-600 p-3 rounded-xl text-white"><Award size={24}/></div><div><p className="font-bold text-sm">Premier Reputation</p><p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Voted #1 in Costa del Sol</p></div></div>
                   </div>
                   <Link to="/careers/apply" className="w-full inline-flex items-center justify-center bg-red-600 text-white py-6 rounded-2xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-white hover:text-slate-900 transition-all shadow-2xl group">Apply for a Position <ArrowRight className="ml-3 group-hover:translate-x-1 transition-transform"/></Link>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-24 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-100">
                <HeartHandshake className="text-white w-7 h-7" />
              </div>
              <div className="text-left">
                <span className="text-2xl font-bold text-slate-900 block leading-none">Angels Nursing</span>
                <span className="text-xs font-bold text-red-600 uppercase tracking-widest">Agency SL</span>
              </div>
           </div>
           <div className="flex flex-col md:items-end gap-2 text-center md:text-right">
             <p className="text-slate-400 text-[10px] tracking-[0.2em] uppercase">© 2025 Angels Nursing Agency SL. Marbella. Spain.</p>
             <p className="text-slate-300 text-[9px] tracking-widest uppercase">Registered Health Provider: Junta de Andalucía</p>
           </div>
        </div>
      </footer>
    </div>
  );
}
