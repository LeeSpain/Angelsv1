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
} from "lucide-react";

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

  const heroImageUrl = useMemo(() => {
    // ✅ Put your own image in /public/images/hero.jpg for best results
    // return "/images/hero.jpg";
    // Placeholder (swap this out):
    return "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&q=80&w=1400";
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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
      title: "Home Care Visits",
      description:
        "Regular visits from qualified carers to support daily routines, personal care, and companionship.",
      longDescription:
        "Our Home Care Visits support independence while providing the practical help needed for a safe and comfortable life at home. Care plans are tailored, respectful, and designed to fit your routine — not disrupt it.",
      benefits: [
        "Personal hygiene and dressing assistance",
        "Meal preparation and hydration support",
        "Light domestic duties and organisation",
        "Companionship and wellbeing checks",
        "Medication reminders and prompts",
      ],
      color: "bg-rose-50 text-rose-600",
    },
    {
      icon: Stethoscope,
      title: "Nursing Care",
      description:
        "Professional nursing services including medication support, wound care, and health monitoring.",
      longDescription:
        "Clinical support delivered at home. Our nursing care focuses on safety, continuity, and collaboration with your GP or specialist — helping reduce hospital readmissions and ensuring professional oversight where needed.",
      benefits: [
        "Post-operative recovery support",
        "Complex wound dressing and care",
        "Catheter and stoma management",
        "Vital signs monitoring and reporting",
        "Palliative and comfort-focused support",
      ],
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      icon: Shield,
      title: "Night Care",
      description:
        "Overnight support for safety, reassurance, mobility assistance, and peace of mind for families.",
      longDescription:
        "Night-time can be the most challenging period. We offer both sleeping nights (reassurance) and waking nights (active support) depending on needs — ensuring safety, comfort, and restful mornings.",
      benefits: [
        "Evening and morning routines",
        "Toileting and continence support",
        "Safety monitoring for dementia/wandering",
        "Reassurance and comfort through the night",
        "Respite for family caregivers",
      ],
      color: "bg-amber-50 text-amber-600",
    },
    {
      icon: Heart,
      title: "Live-in Care",
      description:
        "Dedicated live-in care providing round-the-clock support in the comfort and familiarity of home.",
      longDescription:
        "A high-quality alternative to residential care. A dedicated professional lives in the home to support daily life, reduce risk, and build consistent trust — often improving wellbeing and stability significantly.",
      benefits: [
        "Consistent one-to-one support",
        "Flexible daily scheduling",
        "Stay in familiar surroundings",
        "Household and lifestyle assistance",
        "Enhanced safety and fall prevention",
      ],
      color: "bg-sky-50 text-sky-600",
    },
  ];

  const regions = [
    { name: "Costa del Sol", cities: "Marbella, Málaga, Estepona, Fuengirola", path: "/regions/costa-del-sol" },
    { name: "Costa Blanca", cities: "Alicante, Benidorm, Torrevieja, Jávea", path: "#" },
    { name: "Costa Almería", cities: "Almería, Mojácar, Roquetas de Mar", path: "#" },
    { name: "Costa Cálida", cities: "Murcia, Cartagena, Mar Menor", path: "#" },
  ];

  const updateContact = (key: keyof typeof contactForm, value: any) => {
    setContactForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactSubmitting) return;

    setContactError(null);
    setContactSent(false);

    if (!contactForm.fullName.trim()) return setContactError("Please enter your full name.");
    if (!contactForm.email.trim()) return setContactError("Please enter your email.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim()))
      return setContactError("Please enter a valid email address.");
    if (!contactForm.message.trim()) return setContactError("Please tell us what you need help with.");
    if (!contactForm.consent) return setContactError("Please confirm consent so we can contact you.");

    setContactSubmitting(true);
    try {
      // ✅ Change this endpoint to your real gateway/backend if needed
      const res = await fetch("http://localhost:3001/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contactForm,
          source: "landing-page",
          createdAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error("Request failed");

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
      setContactError("We couldn’t send your message. Please try again or call us directly.");
    } finally {
      setContactSubmitting(false);
    }
  };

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
            <div className="hidden md:flex items-center gap-8">
              <button
                onClick={() => scrollToSection("services")}
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${
                  scrolled ? "text-slate-600" : "text-white/90"
                }`}
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection("areas")}
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${
                  scrolled ? "text-slate-600" : "text-white/90"
                }`}
              >
                Areas
              </button>
              <button
                onClick={() => scrollToSection("careers")}
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${
                  scrolled ? "text-slate-600" : "text-white/90"
                }`}
              >
                Careers
              </button>
              <button
                onClick={() => scrollToSection("contact")}
                className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-red-500 ${
                  scrolled ? "text-slate-600" : "text-white/90"
                }`}
              >
                Contact
              </button>

              <Link
                to="/auth"
                className={`px-5 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                  scrolled
                    ? "bg-slate-100 text-slate-800 hover:bg-slate-200"
                    : "bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white hover:text-red-600"
                }`}
              >
                Log in
              </Link>

              <Link
                to="/appointment-request"
                className="px-5 py-2.5 bg-red-600 rounded-lg text-[10px] font-bold uppercase tracking-widest text-white shadow-lg hover:bg-red-700 transition-all active:scale-95"
                style={{ boxShadow: "0 4px 14px rgba(239, 68, 68, 0.3)" }}
              >
                Request Care
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg relative z-[510] transition-transform active:scale-90"
            >
              {mobileMenuOpen ? (
                <X className={scrolled || mobileMenuOpen ? "text-slate-900" : "text-white"} size={32} />
              ) : (
                <Menu className={scrolled ? "text-slate-900" : "text-white"} size={32} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 w-full h-screen bg-white z-[505] animate-in slide-in-from-top duration-300 overflow-y-auto">
            <div className="flex flex-col h-full px-6 pt-32 pb-10 space-y-8">
              <button
                onClick={() => scrollToSection("services")}
                className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl"
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection("areas")}
                className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl"
              >
                Areas We Cover
              </button>
              <button
                onClick={() => scrollToSection("careers")}
                className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl"
              >
                Join Our Team
              </button>
              <button
                onClick={() => scrollToSection("contact")}
                className="text-left text-slate-800 font-bold uppercase tracking-[0.2em] text-2xl"
              >
                Contact
              </button>

              <div className="pt-8 flex flex-col gap-4 border-t border-slate-100 mt-auto">
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-5 text-center border border-slate-200 rounded-2xl font-bold uppercase tracking-widest text-sm text-slate-700 shadow-sm"
                >
                  Log in
                </Link>
                <Link
                  to="/appointment-request"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-5 text-center bg-red-600 rounded-2xl font-bold uppercase tracking-widest text-sm text-white shadow-xl shadow-red-100"
                >
                  Request Care
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* HERO (Full image background + premium overlay) */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src={heroImageUrl} alt="Angels Nursing Care" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-950/70 to-red-950/70" />
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+")`,
            }}
          />
          <div className="absolute top-24 left-10 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-20 right-10 w-[30rem] h-[30rem] bg-rose-500/10 rounded-full blur-[150px] pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Copy */}
            <div className="text-center lg:text-left space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-red-200 text-[10px] font-bold uppercase tracking-[0.3em]">
                <Sun className="w-4 h-4 text-amber-400" />
                Trusted Home Care in Spain
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[0.95] tracking-tight">
                Compassionate Care,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-300 italic font-serif font-normal">
                  Right at Home.
                </span>
              </h1>

              <p className="text-xl text-slate-200/90 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Supporting <span className="text-white">expats</span>, <span className="text-white">families abroad</span> and{" "}
                <span className="text-white">seniors</span> across Spain’s coastline with professional, respectful care.
              </p>

              <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start">
                <button
                  onClick={() => scrollToSection("contact")}
                  className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all active:scale-95"
                  style={{ boxShadow: "0 20px 40px -10px rgba(225, 29, 72, 0.4)" }}
                >
                  Contact Form
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>

                <Link
                  to="/appointment-request"
                  className="inline-flex items-center justify-center gap-3 px-10 py-5 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white font-bold uppercase tracking-widest text-sm hover:bg-white/10 transition-all"
                >
                  Request Assessment
                </Link>
              </div>

              <div className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-10 text-white/70 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Licensed & Vetted</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Family Updates</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Premium Standard</span>
                </div>
              </div>
            </div>

            {/* Hero card (quick contact promise) */}
            <div className="hidden lg:block animate-in zoom-in duration-1000">
              <div className="relative rounded-[3.5rem] overflow-hidden border border-white/15 bg-white/5 backdrop-blur-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.55)]">
                <div className="p-12">
                  <div className="flex items-center gap-4 mb-10">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-xl">
                      <HeartHandshake className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="text-white font-bold text-2xl tracking-tight leading-none">Fast, Calm Guidance</div>
                      <div className="text-[10px] text-white/60 font-bold uppercase tracking-[0.2em] mt-1">
                        English & Spanish support
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 text-left">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                        <Mail size={18} />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">Message us now</p>
                        <p className="text-white/70 text-sm leading-relaxed">
                          Use the contact form and we’ll respond as soon as possible.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0">
                        <Phone size={18} />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">Prefer a call?</p>
                        <p className="text-white/70 text-sm leading-relaxed">
                          Include your phone number and best time to reach you.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => scrollToSection("contact")}
                      className="w-full mt-6 bg-red-600 hover:bg-white hover:text-red-600 text-white py-5 rounded-2xl font-bold uppercase tracking-[0.2em] text-xs transition-all shadow-2xl active:scale-95"
                    >
                      Open Contact Form
                    </button>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 opacity-70">
          <div className="w-7 h-12 rounded-full border border-white/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
          </div>
        </div>
      </section>

      {/* TRUST STRIP (quick credibility) */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <ShieldCheck className="text-emerald-600" />
                <p className="text-slate-900 font-bold text-sm">Professional Standards</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Reliable, respectful care with clear routines and documentation.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <Users className="text-emerald-600" />
                <p className="text-slate-900 font-bold text-sm">Family Reassurance</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Ideal for families abroad — clarity, updates, and a trusted contact point.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="text-amber-500" />
                <p className="text-slate-900 font-bold text-sm">Fast Response</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Situations change quickly — we keep communication simple and prompt.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-3">
                <HeartHandshake className="text-red-600" />
                <p className="text-slate-900 font-bold text-sm">Human-First Care</p>
              </div>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Dignity, calm, patience — care you’d choose for your own family.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-32 bg-slate-50 relative scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
              Our Services
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
              Clinical Excellence & Care
            </h2>
            <p className="text-slate-500 font-medium">Tap any service to view details and benefits.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedService(service)}
                className="group text-left bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 hover:shadow-2xl hover:border-red-100 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
              >
                <div className={`w-16 h-16 ${service.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-sm`}>
                  <service.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight group-hover:text-red-600 transition-colors">
                  {service.title}
                </h3>
                <p className="text-slate-500 leading-relaxed text-sm font-medium mb-6">{service.description}</p>
                <div className="flex items-center text-xs font-bold text-red-500 uppercase tracking-widest">
                  Learn More <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-16 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => scrollToSection("contact")}
              className="inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all active:scale-95"
              style={{ boxShadow: "0 20px 40px -10px rgba(225, 29, 72, 0.18)" }}
            >
              Contact Form <ArrowRight className="w-5 h-5" />
            </button>
            <Link
              to="/appointment-request"
              className="inline-flex items-center justify-center gap-3 px-10 py-5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-bold uppercase tracking-widest text-sm hover:bg-slate-50 transition-all"
            >
              Request Assessment
            </Link>
          </div>
        </div>
      </section>

      {/* Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 sm:p-6 md:p-8 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setSelectedService(null)} />
          <div className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-red-50 hover:text-red-500 transition-all z-10"
            >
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
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trusted Clinical Standard</span>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <p className="text-slate-600 leading-relaxed font-medium">{selectedService.longDescription}</p>

                <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-100">
                  <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Zap size={14} className="text-amber-500" /> Key Benefits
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

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Link
                    to="/appointment-request"
                    className="flex-1 bg-red-600 text-white text-center py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-900 transition-all shadow-xl shadow-red-100"
                  >
                    Request this Service
                  </Link>
                  <button
                    onClick={() => setSelectedService(null)}
                    className="flex-1 bg-white border border-slate-200 text-slate-600 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
                  >
                    Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AREAS */}
      <section
        id="areas"
        className="py-32 bg-gradient-to-br from-slate-950 to-slate-900 text-white rounded-[4rem] lg:rounded-[6rem] mx-4 sm:mx-10 mb-24 overflow-hidden relative shadow-2xl scroll-mt-24"
      >
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none">
          <MapPin size={400} />
        </div>

        <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-10 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-16 gap-8 text-left">
            <div className="max-w-2xl">
              <span className="inline-block px-4 py-1.5 bg-white/10 text-red-300 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                Coverage
              </span>
              <h2 className="text-5xl sm:text-6xl font-bold tracking-tighter mb-4">Spanish Coastal Presence.</h2>
              <p className="text-xl text-slate-400 font-medium">
                Professional home care across Spain’s coastline — ideal for expats and families abroad.
              </p>
            </div>

            <button
              onClick={() => scrollToSection("contact")}
              className="bg-red-600 hover:bg-white hover:text-red-600 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all shadow-2xl active:scale-95"
            >
              Contact Form
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {regions.map((region, idx) => (
              <Link
                key={idx}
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

      {/* CONTACT (the main thing you asked for) */}
      <section id="contact" className="py-32 bg-slate-50 relative overflow-hidden scroll-mt-24">
        <div className="absolute -top-10 -left-10 w-72 h-72 bg-red-600/10 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-rose-600/10 rounded-full blur-[110px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left copy */}
            <div className="space-y-8 text-left">
              <div>
                <span className="inline-block px-4 py-1.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                  Contact
                </span>
                <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
                  Let’s make care{" "}
                  <span className="text-red-600 italic font-serif font-normal">simple.</span>
                </h2>
                <p className="text-slate-500 font-medium leading-relaxed mt-4 max-w-xl">
                  Tell us what you need and we’ll guide you calmly and clearly — ideal for expats, families abroad,
                  and seniors living in Spain.
                </p>
              </div>

              <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 border border-red-100 shrink-0">
                    <Phone size={22} />
                  </div>
                  <div>
                    <p className="text-slate-900 font-bold tracking-tight">Prefer to talk?</p>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                      Include a phone number and the best time to call. We’ll take it from there.
                    </p>
                    <p className="text-slate-900 font-bold mt-2">+34 951 123 456</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mt-1">
                      Example number (replace)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shrink-0">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <p className="text-slate-900 font-bold tracking-tight">Private & secure</p>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                      Your information is used only to respond to your request and help you organise care.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <Mail className="text-red-600" size={18} />
                    <p className="text-slate-900 font-bold text-sm">Fast reply</p>
                  </div>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">
                    We respond as soon as possible and keep the process simple.
                  </p>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <HeartHandshake className="text-red-600" size={18} />
                    <p className="text-slate-900 font-bold text-sm">Human-first</p>
                  </div>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">
                    Dignity, patience, and calm communication with families.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-xl border border-slate-100">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Send a message</h3>
                <p className="text-slate-500 text-sm font-medium mt-2">
                  Tell us what you need — we’ll respond as soon as possible.
                </p>
              </div>

              {contactSent && (
                <div className="mb-8 p-5 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-semibold flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-emerald-600" />
                  Message received. We’ll contact you shortly.
                </div>
              )}

              {contactError && (
                <div className="mb-8 p-5 rounded-2xl bg-red-50 border border-red-100 text-red-700 text-sm font-semibold">
                  {contactError}
                </div>
              )}

              <form onSubmit={submitContact} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                      Full Name
                    </label>
                    <input
                      value={contactForm.fullName}
                      onChange={(e) => updateContact("fullName", e.target.value)}
                      className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                      placeholder="Your name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                      Email
                    </label>
                    <input
                      value={contactForm.email}
                      onChange={(e) => updateContact("email", e.target.value)}
                      className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                      Phone (optional)
                    </label>
                    <input
                      value={contactForm.phone}
                      onChange={(e) => updateContact("phone", e.target.value)}
                      className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                      placeholder="+34..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                      Region
                    </label>
                    <select
                      value={contactForm.region}
                      onChange={(e) => updateContact("region", e.target.value)}
                      className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                    >
                      <option>Costa del Sol</option>
                      <option>Costa Blanca</option>
                      <option>Costa Almería</option>
                      <option>Costa Cálida</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                    Service Interest
                  </label>
                  <select
                    value={contactForm.serviceInterest}
                    onChange={(e) => updateContact("serviceInterest", e.target.value)}
                    className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                  >
                    <option>Not sure yet</option>
                    <option>Home Care Visits</option>
                    <option>Nursing Care</option>
                    <option>Night Care</option>
                    <option>Live-in Care</option>
                    <option>Respite / Holiday Care</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 ml-1">
                    Message
                  </label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => updateContact("message", e.target.value)}
                    rows={5}
                    className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all text-sm font-medium text-slate-800"
                    placeholder="Tell us what support is needed and when..."
                  />
                </div>

                <label className="flex items-start gap-3 text-sm text-slate-600 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={contactForm.consent}
                    onChange={(e) => updateContact("consent", e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-slate-300 text-red-600 focus:ring-red-500"
                  />
                  <span>
                    I consent to being contacted about this request. (Required)
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="w-full inline-flex items-center justify-center gap-3 px-10 py-5 bg-red-600 rounded-2xl text-white font-bold uppercase tracking-widest text-sm shadow-2xl hover:bg-slate-900 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ boxShadow: "0 20px 40px -10px rgba(225, 29, 72, 0.25)" }}
                >
                  {contactSubmitting ? (
                    <span className="animate-pulse">Sending…</span>
                  ) : (
                    <>
                      Send Message <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold text-center">
                  We use your details only to respond to this request.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CAREERS */}
      <section id="careers" className="py-32 bg-white relative overflow-hidden scroll-mt-24">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none">
          <HeartHandshake size={400} className="text-red-600" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="bg-slate-950 rounded-[4rem] p-10 md:p-20 text-white shadow-3xl">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div className="space-y-8 text-left">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  Work With Angels
                </div>
                <h2 className="text-5xl md:text-6xl font-serif font-bold leading-[1.1] tracking-tight">
                  Build an Elite <br /> <span className="text-red-500">Nursing Career.</span>
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                  Are you a registered nurse or experienced carer in Spain? We offer a premium clinical environment
                  with high standards and strong support.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0">
                      <Euro size={20} />
                    </div>
                    <span className="font-bold text-[10px] uppercase tracking-widest">High Rates</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0">
                      <Shield size={20} />
                    </div>
                    <span className="font-bold text-[10px] uppercase tracking-widest">Full Legal</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0">
                      <Calendar size={20} />
                    </div>
                    <span className="font-bold text-[10px] uppercase tracking-widest">Flexible</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-red-500 border border-white/10 shrink-0">
                      <GraduationCap size={20} />
                    </div>
                    <span className="font-bold text-[10px] uppercase tracking-widest">Training</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-10 md:p-14 space-y-10 text-left">
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold">Apply Today</h3>
                  <p className="text-slate-400 text-sm">Start your clinical vetting process online.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/10">
                    <div className="bg-red-600 p-3 rounded-xl text-white">
                      <FileCheck size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Fast-Track Vetting</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Digital processing</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 p-5 bg-white/5 rounded-2xl border border-white/10">
                    <div className="bg-blue-600 p-3 rounded-xl text-white">
                      <Award size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Premier Reputation</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">High standards</p>
                    </div>
                  </div>
                </div>

                <Link
                  to="/careers/apply"
                  className="w-full inline-flex items-center justify-center bg-red-600 text-white py-6 rounded-2xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-white hover:text-slate-900 transition-all shadow-2xl group"
                >
                  Apply for a Position
                  <ArrowRight className="ml-3 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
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
            <p className="text-slate-400 text-[10px] tracking-[0.2em] uppercase">
              © 2026 Angels Nursing Agency SL. Marbella. Spain.
            </p>
            <p className="text-slate-300 text-[9px] tracking-widest uppercase">
              Registered Health Provider: Junta de Andalucía
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
