
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Euro,
  FileCheck,
  GraduationCap,
  Heart,
  HeartHandshake,
  Home,
  Mail,
  MapPin,
  Menu,
  Phone,
  Shield,
  ShieldCheck,
  Star,
  Stethoscope,
  Sun,
  Users,
  X,
  Zap,
  ImageOff,
  Globe,
  Check,
  Briefcase,
  Loader2,
  Sparkles,
  Award as AwardIcon,
  Clock,
  ShieldCheck as ShieldIcon
} from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

interface ServiceDetail {
  icon: any;
  title: string;
  description: string;
  longDescription: string;
  color: string;
  benefits: string[];
}

export default function LandingPage() {
  const { t, language, setLanguage } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);

  // Contact form state
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [contactForm, setContactForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    region: "Costa del Sol",
    serviceInterest: "Not sure yet",
    message: "",
    consent: false,
  });

  // SITE IMAGE STATE
  const [heroBackgroundUrl, setHeroBackgroundUrl] = useState("");
  const [heroBgOpacity, setHeroBgOpacity] = useState(70);
  const [heroSecondaryUrl, setHeroSecondaryUrl] = useState("");
  const [careersImgUrl, setCareersImgUrl] = useState("");

  const applySettings = (settings: any) => {
    if (settings) {
        setHeroBackgroundUrl(settings.site_hero_bg || "");
        setHeroBgOpacity(settings.site_hero_bg_opacity ?? 70);
        setHeroSecondaryUrl(settings.site_hero_secondary || "");
        setCareersImgUrl(settings.site_careers_img || "");
    }
  };

  const loadVisualSettings = async () => {
      try {
        const settings = await api.settings.get();
        applySettings(settings);
      } catch (e) {
        console.warn("Could not load visual settings.");
      }
  };

  useEffect(() => {
    loadVisualSettings();

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    
    const handleSettingsEvent = (e: any) => {
        if (e.detail) applySettings(e.detail);
        else loadVisualSettings();
    };
    window.addEventListener('site-settings-changed', handleSettingsEvent);
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener('site-settings-changed', handleSettingsEvent);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;

    const headerOffset = 100;
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({ top: offsetPosition, behavior: "smooth" });
  };

  const services: ServiceDetail[] = [
    {
      icon: Home,
      title: language === 'es' ? "Visitas a Domicilio" : "Home Care Visits",
      description: language === 'es' ? "Visitas regulares de cuidadores cualificados para apoyar las rutinas diarias." : "Regular visits from qualified carers to support daily routines, personal care, and companionship.",
      longDescription: language === 'es' ? "Nuestras visitas de cuidado en el hogar apoyan la independencia al tiempo que brindan la ayuda práctica necesaria para una vida segura y cómoda." : "Our Home Care Visits support independence while providing the practical help needed for a safe and comfortable life at home.",
      benefits: language === 'es' ? ["Asistencia en higiene personal", "Preparación de comidas", "Tareas domésticas ligeras", "Acompañamiento", "Recordatorios de medicación"] : ["Personal hygiene and dressing assistance", "Meal preparation and hydration support", "Light domestic duties and organisation", "Companionship and wellbeing checks", "Medication reminders and prompts"],
      color: "bg-rose-50 text-rose-600",
    },
    {
      icon: Stethoscope,
      title: language === 'es' ? "Cuidados de Enfermería" : "Nursing Care",
      description: language === 'es' ? "Servicios profesionales de enfermería incluyendo curas, medicación y monitorización." : "Professional nursing services including medication support, wound care, and health monitoring.",
      longDescription: language === 'es' ? "Soporte clínico entregado en casa. Nuestra enfermería se centra en la seguridad y la colaboración con su médico." : "Clinical support delivered at home. Our nursing care focuses on safety, continuity, and collaboration with your GP or specialist.",
      benefits: language === 'es' ? ["Soporte post-operatorio", "Curas de heridas complejas", "Gestión de catéteres y estomas", "Monitorización de constantes", "Soporte paliativo"] : ["Post-operative recovery support", "Complex wound dressing and care", "Catheter and stoma management", "Vital signs monitoring and reporting", "Palliative and comfort-focused support"],
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      icon: Shield,
      title: language === 'es' ? "Cuidado Nocturno" : "Night Care",
      description: language === 'es' ? "Soporte nocturno para seguridad, movilidad y tranquilidad de las familias." : "Overnight support for safety, reassurance, mobility assistance, and peace of mind for families.",
      longDescription: language === 'es' ? "La noche puede ser el mediocre periodo más difícil. Ofrecemos tanto noches de acompañamiento como de vigilia activa." : "Night-time can be the most challenging period. We offer both sleeping nights (reassurance) and waking nights (active support).",
      benefits: language === 'es' ? ["Rutinas de noche y mañana", "Asistencia para ir al baño", "Monitorización de seguridad", "Tranquilidad nocturna", "Respiro familiar"] : ["Evening and morning routines", "Toileting and continence support", "Safety monitoring for dementia/wandering", "Reassurance and comfort through the night", "Respite for family caregivers"],
      color: "bg-amber-50 text-amber-600",
    },
    {
      icon: Heart,
      title: language === 'es' ? "Cuidado Interno" : "Live-in Care",
      description: language === 'es' ? "Cuidado dedicado las 24 horas en la comodidad y familiaridad de su propio hogar." : "Dedicated live-in care providing round-the-clock support in the comfort and familiarity of home.",
      longDescription: language === 'es' ? "Una alternativa de alta calidad a las residencias. Un profesional vive en el hogar para apoyar la vida diaria." : "A high-quality alternative to residential care. A dedicated professional lives in the home to support daily life.",
      benefits: language === 'es' ? ["Soporte uno-a-uno constante", "Horarios diarios flexibles", "Mantenerse en entorno familiar", "Asistencia en el hogar", "Prevención de caídas"] : ["Consistent one-to-one support", "Flexible daily scheduling", "Stay in familiar surroundings", "Household and lifestyle assistance", "Enhanced safety and fall prevention"],
      color: "bg-sky-50 text-sky-600",
    },
  ];

  const regions = [
    { name: "Costa del Sol", cities: "Marbella, Málaga, Estepona, Fuengirola", path: "/regions/costa-del-sol" },
    { name: "Costa Blanca", cities: "Alicante, Benidorm, Torrevieja, Jávea", path: "/regions/costa-blanca" },
    { name: "Costa Almería", cities: "Almería, Mojácar, Roquetas de Mar", path: "/regions/costa-almeria" },
    { name: "Costa Cálida", cities: "Murcia, Cartagena, Mar Menor", path: "/regions/costa-calida" },
  ];

  const updateContact = (key: keyof typeof contactForm, value: any) => {
    setContactForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactSubmitting) return;

    setContactError(null);
    setContactSent(false);

    if (!contactForm.fullName.trim()) return setContactError(language === 'es' ? "Por favor ingrese su nombre completo." : "Please enter your full name.");
    if (!contactForm.email.trim()) return setContactError(language === 'es' ? "Por favor ingrese su email." : "Please enter your email.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim()))
      return setContactError(language === 'es' ? "Por favor ingrese un email válido." : "Please enter a valid email address.");
    if (!contactForm.message.trim()) return setContactError(language === 'es' ? "Por favor cuéntenos en qué podemos ayudarle." : "Please tell us what you need help with.");
    if (!contactForm.consent) return setContactError(language === 'es' ? "Por favor confirme el consentimiento para contactarle." : "Please confirm consent so we can contact you.");

    setContactSubmitting(true);
    try {
      await api.public.contact({
        ...contactForm,
        source: "landing-page",
        createdAt: new Date().toISOString(),
      });

      setContactSent(true);
      setContactForm({
        fullName: "",
        email: "",
        phone: "",
        region: "Costa del Sol",
        serviceInterest: "Not sure yet",
        message: "",
        consent: false,
      });
    } catch {
      setContactError(language === 'es' ? "No pudimos enviar su mensaje. Por favor inténtelo de nuevo." : "We couldn’t send your message. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  };

  const fieldLabelClasses = "text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1 block mb-2";
  const fieldInputClasses = "w-full p-4 rounded-2xl border border-slate-200 bg-white/50 backdrop-blur-sm focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/5 outline-none text-sm font-bold transition-all placeholder:text-slate-300";

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* NAV */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[500] transition-all duration-500 ease-in-out ${
          scrolled ? "bg-white/95 backdrop-blur-md shadow-xl py-3" : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group shrink-0 relative z-[510]">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-7 h-7 text-white" />
              </div>
              <div className="flex flex-col text-left">
                <span className={`text-xl font-bold tracking-tight leading-none ${scrolled ? "text-slate-900" : "text-white"}`}>
                  Angels
                </span>
                <span className={`text-xl font-light leading-none ${scrolled ? "text-red-600" : "text-red-200"}`}>
                  {" "}
                  Nursing
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6 lg:gap-8">
              <button onClick={() => scrollToSection("services")} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? "text-slate-600" : "text-white/90"}`}>{t('landing.nav.services')}</button>
              <button onClick={() => scrollToSection("areas")} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? "text-slate-600" : "text-white/90"}`}>{t('landing.nav.areas')}</button>
              <button onClick={() => scrollToSection("careers")} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? "text-slate-600" : "text-white/90"}`}>{t('landing.nav.careers')}</button>
              <button onClick={() => scrollToSection("contact")} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${scrolled ? "text-slate-600" : "text-white/90"}`}>{t('landing.nav.contact')}</button>
              
              {/* Language Switcher */}
              <div className={`flex p-0.5 rounded-lg border transition-colors ${scrolled ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'en' ? (scrolled ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/10 text-white shadow-sm') : (scrolled ? 'text-slate-400 hover:text-slate-600' : 'text-white/40 hover:text-white')}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('es')}
                  className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'es' ? (scrolled ? 'bg-white text-slate-900 shadow-sm' : 'bg-white/10 text-white shadow-sm') : (scrolled ? 'text-slate-400 hover:text-slate-600' : 'text-white/40 hover:text-white')}`}
                >
                  ES
                </button>
              </div>

              <Link to="/auth" className={`px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${scrolled ? "bg-slate-100 text-slate-800 hover:bg-slate-200" : "bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white hover:text-red-600"}`}>{t('landing.nav.login')}</Link>
              <Link to="/appointment-request" className="px-5 py-2.5 bg-red-600 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white shadow-lg hover:bg-red-700 transition-all active:scale-95" style={{ boxShadow: "0 4px 14px rgba(239, 68, 68, 0.3)" }}>{t('landing.nav.request')}</Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
               {/* Mobile Language Switcher */}
               <div className={`flex p-0.5 rounded-lg border transition-colors ${scrolled ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded text-[9px] font-black tracking-widest ${language === 'en' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400'}`}>EN</button>
                <button onClick={() => setLanguage('es')} className={`px-2 py-1 rounded text-[9px] font-black tracking-widest ${language === 'es' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400'}`}>ES</button>
              </div>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg relative z-[510] transition-transform active:scale-90">
                {mobileMenuOpen ? <X className={scrolled || mobileMenuOpen ? "text-slate-900" : "text-white"} size={32} /> : <Menu className={scrolled ? "text-slate-900" : "text-white"} size={32} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 w-full h-screen bg-white z-[505] animate-in slide-in-from-top duration-300 overflow-y-auto">
            <div className="flex flex-col h-full px-6 pt-32 pb-10 space-y-8">
              <button onClick={() => scrollToSection("services")} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">{t('landing.nav.services')}</button>
              <button onClick={() => scrollToSection("areas")} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">{t('landing.nav.areas')}</button>
              <button onClick={() => scrollToSection("careers")} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">{t('landing.nav.careers')}</button>
              <button onClick={() => scrollToSection("contact")} className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl">{t('landing.nav.contact')}</button>
              <div className="pt-8 flex flex-col gap-4 border-t border-slate-100 mt-auto">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="w-full py-5 text-center border border-slate-200 rounded-2xl font-bold uppercase tracking-widest text-sm text-slate-700 shadow-sm">{t('landing.nav.login')}</Link>
                <Link to="/appointment-request" onClick={() => setMobileMenuOpen(false)} className="w-full py-5 text-center bg-red-600 rounded-2xl font-bold uppercase tracking-widest text-sm text-white shadow-xl shadow-red-100">{t('landing.nav.request')}</Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-slate-950">
          {heroBackgroundUrl ? (
            <img 
              src={heroBackgroundUrl} 
              alt="Background" 
              style={{ opacity: heroBgOpacity / 100 }}
              className="w-full h-full object-cover object-center transition-opacity duration-1000" 
            />
          ) : (
             <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center opacity-20">
                    <HeartHandshake size={120} className="text-slate-700" />
                </div>
             </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/70 via-slate-950/40 to-red-950/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Copy */}
            <div className="text-center lg:text-left space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-red-200 text-[10px] font-bold uppercase tracking-[0.3em]">
                <Sun className="w-4 h-4 text-amber-400" />
                {t('landing.hero.tagline')}
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[0.95] tracking-tight">
                {t('landing.hero.title_part1')}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-300 italic font-serif font-normal">
                  {t('landing.hero.title_part2')}
                </span>
              </h1>

              <p className="text-xl text-slate-100 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                {t('landing.hero.description')}
              </p>

              <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start">
                <button
                  onClick={() => scrollToSection("contact")}
                  className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all active:scale-95"
                  style={{ boxShadow: "0 20px 40px -10px rgba(225, 29, 72, 0.4)" }}
                >
                  {t('landing.hero.cta_primary')}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <Link
                  to="/appointment-request"
                  className="inline-flex items-center justify-center gap-3 px-10 py-5 bg-white/5 backdrop-blur-sm border border-white/20 rounded-2xl text-white font-bold uppercase tracking-widest text-sm hover:bg-white/10 transition-all"
                >
                  {t('landing.hero.cta_secondary')}
                </Link>
              </div>

              <div className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-10 text-white/70 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{t('landing.hero.badge.licensed')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{t('landing.hero.badge.updates')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{t('landing.hero.badge.premium')}</span>
                </div>
              </div>
            </div>

            {/* Right Side - Image Card */}
            <div className="hidden lg:block animate-in zoom-in duration-1000 relative">
              <div className="relative group">
                <div className="absolute -inset-4 bg-red-500/10 rounded-[4rem] blur-3xl opacity-50 pointer-events-none"></div>
                <div className="relative rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.55)] border-[12px] border-white ring-1 ring-slate-100/10 bg-slate-200">
                  {heroSecondaryUrl ? (
                    <img 
                      src={heroSecondaryUrl} 
                      alt="Interaction" 
                      className="w-full h-[650px] object-cover object-center transition-transform duration-[4s] group-hover:scale-105 block"
                      loading="eager"
                    />
                  ) : (
                    <div className="w-full h-[650px] bg-slate-300 flex flex-col items-center justify-center text-slate-400 gap-4">
                        <ImageOff size={64} strokeWidth={1} />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No Interaction Image</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none"></div>
                  
                  {/* Quality Badge Overlay */}
                  <div className="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[3rem] shadow-2xl animate-float pointer-events-none">
                    <div className="flex items-center gap-6 text-white">
                      <div className="w-16 h-16 rounded-3xl bg-red-600 flex items-center justify-center shadow-xl shrink-0">
                        <HeartHandshake size={32} />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-2xl tracking-tight leading-none mb-1">Compassionate Care</div>
                        <div className="text-xs text-white/70 font-bold uppercase tracking-[0.2em]">Private Nursing Support in Spain</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <ShieldCheck className="text-emerald-600" />
                <p className="text-slate-900 font-bold text-sm">{t('landing.trust.pro.title')}</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{t('landing.trust.pro.desc')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <Users className="text-emerald-600" />
                <p className="text-slate-900 font-bold text-sm">{t('landing.trust.family.title')}</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{t('landing.trust.family.desc')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="text-amber-500" />
                <p className="text-slate-900 font-bold text-sm">{t('landing.trust.response.title')}</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{t('landing.trust.response.desc')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <HeartHandshake className="text-red-600" />
                <p className="text-slate-900 font-bold text-sm">{t('landing.trust.human.title')}</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{t('landing.trust.human.desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-32 bg-slate-50 relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">{t('landing.services.tag')}</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 tracking-tight">{t('landing.services.title')}</h2>
            <p className="text-slate-500 font-medium">{t('landing.services.desc')}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, idx) => (
              <button key={idx} onClick={() => setSelectedService(service)} className="group text-left bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 hover:shadow-2xl hover:border-red-100 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                <div className={`w-16 h-16 ${service.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-sm`}><service.icon className="w-8 h-8" /></div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight group-hover:text-red-600 transition-colors">{service.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm font-medium mb-6">{service.description}</p>
                <div className="flex items-center text-xs font-bold text-red-500 uppercase tracking-widest">Learn More <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" /></div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* AREAS */}
      <section id="areas" className="py-32 bg-gradient-to-br from-slate-950 to-slate-900 text-white rounded-[4rem] lg:rounded-[6rem] mx-4 sm:mx-10 mb-24 overflow-hidden relative shadow-2xl scroll-mt-24">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none"><MapPin size={400} /></div>
        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-10 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-16 gap-8 text-left">
            <div className="max-w-2xl">
              <span className="inline-block px-4 py-1.5 bg-white/10 text-red-300 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">{t('landing.areas.tag')}</span>
              <h2 className="text-5xl sm:text-6xl font-bold tracking-tighter mb-4">{t('landing.areas.title')}</h2>
              <p className="text-xl text-slate-400 font-medium">{t('landing.areas.desc')}</p>
            </div>
            <button onClick={() => scrollToSection("contact")} className="bg-red-600 hover:bg-white hover:text-red-600 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all shadow-2xl active:scale-95">{t('landing.hero.cta_primary')}</button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {regions.map((region, idx) => (
              <Link key={idx} to={region.path} className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-10 hover:bg-white/10 hover:border-red-500/50 transition-all duration-500 text-left">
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

      {/* RECRUITMENT / CAREERS SECTION - RESTORED */}
      <section id="careers" className="py-32 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
                {/* Image Side */}
                <div className="relative order-2 lg:order-1 animate-in slide-in-from-left duration-700">
                    <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border-8 border-slate-50 bg-slate-100 group">
                        {careersImgUrl ? (
                            <img 
                                src={careersImgUrl} 
                                alt="Careers at Angels" 
                                className="w-full h-[550px] object-cover transition-transform duration-700 group-hover:scale-105" 
                            />
                        ) : (
                            <div className="w-full h-[550px] bg-slate-200 flex flex-col items-center justify-center text-slate-400 gap-4">
                                <ImageOff size={48} strokeWidth={1} />
                                <p className="text-[10px] font-bold uppercase tracking-widest">No Recruitment Image</p>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none"></div>
                        <div className="absolute bottom-8 left-8 bg-white/95 backdrop-blur p-6 rounded-2xl shadow-xl max-w-xs border border-slate-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><AwardIcon size={20} /></div>
                                <span className="text-xs font-bold text-slate-800 uppercase tracking-tight">Vetted Professionals</span>
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">We provide full support for TIE/NIE holders and ongoing clinical training for all staff.</p>
                        </div>
                    </div>
                </div>

                {/* Content Side */}
                <div className="space-y-8 order-1 lg:order-2 text-left">
                    <div className="space-y-4">
                        <span className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">{t('landing.nav.careers')}</span>
                        <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-none uppercase">{t('public.careers.title')}</h2>
                        <p className="text-lg text-slate-500 font-medium leading-relaxed">Join Southern Spain's most respected private nursing community. We offer flexibility, professional growth, and a focus on dignified care.</p>
                    </div>

                    <div className="grid gap-6">
                        {[
                            { icon: Clock, title: 'Flexible Scheduling', desc: 'Choose visits that fit your clinical availability and lifestyle.' },
                            { icon: ShieldIcon, title: 'Compliance Support', desc: 'We assist with social security registration and contract management.' },
                            { icon: GraduationCap, title: 'Clinical Excellence', desc: 'Continuous learning environment and specialized procedure training.' }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-5 group">
                                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                                    <item.icon size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-slate-900 text-lg leading-none">{item.title}</h4>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-6">
                        <Link 
                            to="/careers/apply" 
                            className="inline-flex items-center justify-center gap-3 px-12 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-emerald-600 transition-all active:scale-95 group"
                        >
                            Apply to join the team
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-32 bg-slate-50 relative overflow-hidden scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8 text-left">
              <div>
                <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">{t('landing.contact.tag')}</span>
                <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">{t('landing.contact.title')}</h2>
                <p className="text-slate-500 font-medium leading-relaxed mt-4 max-w-xl">{t('landing.contact.desc')}</p>
              </div>
              <div className="space-y-6">
                 <div className="flex items-center gap-4 text-slate-600">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-100 text-red-500"><Phone size={18} /></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Call Regional Office</p><p className="font-bold">+34 952 00 00 00</p></div>
                 </div>
                 <div className="flex items-center gap-4 text-slate-600">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-100 text-red-500"><Mail size={18} /></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Direct Comms</p><p className="font-bold">office@angelsnursing.es</p></div>
                 </div>
              </div>
            </div>
            {/* Form Card */}
            <div className="bg-white rounded-[3.5rem] p-10 md:p-14 shadow-2xl border border-slate-100 relative overflow-hidden text-left group">
              <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:scale-110 transition-transform"><HeartHandshake size={200} /></div>
              <div className="mb-10 relative z-10">
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{t('landing.contact.form.title')}</h3>
                <p className="text-slate-500 text-sm font-medium mt-2">{t('landing.contact.form.subtitle')}</p>
              </div>
              
              {contactSent ? (
                <div className="py-12 text-center animate-in zoom-in duration-500 relative z-10">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-100/50"><CheckCircle2 size={40} /></div>
                  <h4 className="text-2xl font-bold text-slate-900 mb-2">Message Synchronized.</h4>
                  <p className="text-slate-500 font-medium">One of our regional lead nurses will contact you within the next 24 hours.</p>
                  <button onClick={() => setContactSent(false)} className="mt-8 text-xs font-bold uppercase tracking-widest text-red-500 hover:underline">Send another inquiry</button>
                </div>
              ) : (
                <form onSubmit={submitContact} className="space-y-6 relative z-10">
                  {contactError && <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs font-bold flex items-center gap-3 animate-in shake"><X size={16} /> {contactError}</div>}
                  
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className={fieldLabelClasses}>{t('landing.contact.form.name')}</label>
                      <input 
                        value={contactForm.fullName} 
                        onChange={(e) => updateContact("fullName", e.target.value)} 
                        className={fieldInputClasses}
                        placeholder="John Doe" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={fieldLabelClasses}>{t('landing.contact.form.email')}</label>
                      <input 
                        type="email"
                        value={contactForm.email} 
                        onChange={(e) => updateContact("email", e.target.value)} 
                        className={fieldInputClasses}
                        placeholder="john@example.com" 
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className={fieldLabelClasses}>{t('landing.contact.form.phone')}</label>
                      <input 
                        value={contactForm.phone} 
                        onChange={(e) => updateContact("phone", e.target.value)} 
                        className={fieldInputClasses}
                        placeholder="+34 ..." 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className={fieldLabelClasses}>{t('landing.contact.form.region')}</label>
                      <select 
                        value={contactForm.region} 
                        onChange={(e) => updateContact("region", e.target.value)} 
                        className={`${fieldInputClasses} appearance-none cursor-pointer`}
                      >
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                        <option value="Costa Almería">Costa Almería</option>
                        <option value="Costa Cálida">Costa Cálida</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className={fieldLabelClasses}>{t('landing.contact.form.service')}</label>
                    <select 
                      value={contactForm.serviceInterest} 
                      onChange={(e) => updateContact("serviceInterest", e.target.value)} 
                      className={`${fieldInputClasses} appearance-none cursor-pointer`}
                    >
                      <option value="Not sure yet">Not sure yet</option>
                      <option value="Home Care">Home Care Visits</option>
                      <option value="Nursing">Nursing Care</option>
                      <option value="Night Care">Night Care</option>
                      <option value="Live-in">Live-in Care</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className={fieldLabelClasses}>{t('landing.contact.form.message')}</label>
                    <textarea 
                      value={contactForm.message} 
                      onChange={(e) => updateContact("message", e.target.value)} 
                      className={`${fieldInputClasses} min-h-[120px] resize-none pt-4`}
                      placeholder="Please specify any medical requirements or preferred dates..."
                    />
                  </div>

                  <div className="pt-2">
                    <label className="flex items-start gap-4 cursor-pointer group select-none">
                      <input 
                        type="checkbox" 
                        checked={contactForm.consent} 
                        onChange={(e) => updateContact("consent", e.target.checked)}
                        className="mt-1 w-6 h-6 rounded-lg text-red-600 focus:ring-red-500 border-slate-200" 
                      />
                      <span className="text-[11px] font-medium text-slate-500 leading-relaxed group-hover:text-slate-700 transition-colors">
                        {t('landing.contact.form.consent')}
                      </span>
                    </label>
                  </div>

                  <button 
                    type="submit" 
                    disabled={contactSubmitting} 
                    className="w-full bg-red-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-slate-950 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-3 mt-4"
                    style={{ boxShadow: "0 20px 40px -10px rgba(225, 29, 72, 0.3)" }}
                  >
                    {contactSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                    {contactSubmitting ? t('landing.contact.form.sending') : t('landing.contact.form.submit')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
      
      {/* FOOTER */}
      <footer className="bg-slate-950 py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg"><HeartHandshake className="text-white w-7 h-7" /></div>
             <div className="text-left"><span className="text-xl font-bold text-white block leading-none">Angels Nursing</span><span className="text-[10px] font-black text-red-400 uppercase tracking-widest">Agency SL</span></div>
          </div>
          <div className="flex flex-col md:items-end gap-2 text-center md:text-right">
             <p className="text-slate-500 text-[10px] font-bold tracking-[0.2em] uppercase">© 2025 Angels Nursing Agency SL. Spain.</p>
             <p className="text-slate-600 text-[9px] font-black tracking-widest uppercase">{t('landing.footer.reg')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
