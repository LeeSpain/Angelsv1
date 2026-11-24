import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Loader2, Info, Key, Shield, TrendingUp, UserCheck, Calculator, Heart } from "lucide-react";
import { User } from "../types";
import { api, isDemoMode } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { LangToggle, Wordmark, BRAND } from "../components/public/PublicShell";

interface LoginProps {
  onLogin: (user: User) => void;
}

const copy = {
  en: {
    title: "Welcome back.",
    sub: "Client, family and staff access to the Angels care platform.",
    setupTitle: "Administrator setup",
    setupSub: "Create the master administrative profile.",
    name: "Full name",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    createAccount: "Create account",
    setupLink: "Administrative setup",
    backToLogin: "Back to login",
    recovery: "Forgotten password?",
    quick: "Quick access",
    demo: ["Owner", "Nicki, clinical advisor", "Lead nurse", "Tracy, office", "HR manager", "Carer", "Accountant"],
    quickHint: "Demo only: click a role to sign in without a password. Hidden on the live site.",
    patient: "Looking to arrange care?",
    patientCta: "Book a free assessment",
    error: "Invalid credentials.",
    legalFooter: (year: number) =>
      `© ${year} Angels Nursing Care · Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería · RGPD/GDPR compliant`,
  },
  es: {
    title: "Bienvenido de nuevo.",
    sub: "Acceso de clientes, familias y personal a la plataforma Angels.",
    setupTitle: "Configuración de administrador",
    setupSub: "Crea el perfil administrativo principal.",
    name: "Nombre completo",
    email: "Email",
    password: "Contraseña",
    signIn: "Acceder",
    createAccount: "Crear cuenta",
    setupLink: "Configuración administrativa",
    backToLogin: "Volver al acceso",
    recovery: "¿Contraseña olvidada?",
    quick: "Acceso rápido",
    demo: ["Propietario", "Nicki, asesora clínica", "Enfermera responsable", "Tracy, oficina", "RR. HH.", "Cuidador", "Contable"],
    quickHint: "Solo demostración: pulsa un rol para entrar sin contraseña. Oculto en el sitio real.",
    patient: "¿Buscas organizar cuidados?",
    patientCta: "Solicitar valoración gratuita",
    error: "Credenciales no válidas.",
    legalFooter: (year: number) =>
      `© ${year} Angels Nursing Care · Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería · Cumplimiento RGPD`,
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { language } = useLanguage();
  const c = copy[language];
  const navigate = useNavigate();
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      if (isSetupMode) {
        await api.auth.setup({ name, email, password });
      }
      const res = await api.auth.login(email, password);
      localStorage.setItem("token", res.token);
      localStorage.setItem("angels_platform_user", JSON.stringify(res.user));
      onLogin(res.user as User);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || c.error);
    } finally {
      setIsLoading(false);
    }
  };

  // Demo sign-in: one click, no password. Only exists in dev builds (see isDemoMode).
  const handleQuickSelect = async (userEmail: string) => {
    if (isLoading) return;
    setEmail(userEmail);
    setError(null);
    setIsLoading(true);
    try {
      const res = await api.auth.demoLogin(userEmail);
      localStorage.setItem("token", res.token);
      localStorage.setItem("angels_platform_user", JSON.stringify(res.user));
      onLogin(res.user as User);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || c.error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-page px-4 py-14">
      <div className="absolute right-6 top-6">
        <LangToggle />
      </div>

      <div className="mb-8 flex flex-col items-center text-center">
        <Wordmark />
        <h1 className="mt-6 text-3xl font-extrabold tracking-[-0.02em]">{isSetupMode ? c.setupTitle : c.title}</h1>
        <p className="mt-2 max-w-sm text-ink-soft">{isSetupMode ? c.setupSub : c.sub}</p>
      </div>

      <div className="w-full max-w-md rounded-[26px] border border-line bg-white p-8 shadow-lift">
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-tint bg-red-soft p-4 text-sm font-semibold text-red-deep">
            <AlertCircle className="h-[18px] w-[18px] flex-none" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isSetupMode && (
            <label className="block">
              <span className={labelCls}>{c.name}</span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required={isSetupMode} />
            </label>
          )}
          <label className="block">
            <span className={labelCls}>{c.email}</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} required />
          </label>
          <label className="block">
            <span className={labelCls}>{c.password}</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} required />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : isSetupMode ? c.createAccount : c.signIn}
          </button>
        </form>

        <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
          <button
            type="button"
            onClick={() => {
              setIsSetupMode(!isSetupMode);
              setError(null);
            }}
            className="text-xs font-bold uppercase tracking-[0.14em] text-ink-mute transition-colors hover:text-red-dark"
          >
            {isSetupMode ? c.backToLogin : c.setupLink}
          </button>
          <a href={BRAND.emailHref} className="text-xs font-bold uppercase tracking-[0.14em] text-ink-mute hover:text-red-dark">
            {c.recovery}
          </a>
        </div>
      </div>

      {!isSetupMode && isDemoMode() && (
        <div className="mt-6 w-full max-w-md rounded-[26px] border border-line bg-white p-6 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Key className="h-4 w-4 text-red" /> {c.quick}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: c.demo[0], email: "owner@angelsnursing.es", icon: Shield },
              { label: c.demo[1], email: "adviser@angelsnursing.es", icon: Shield },
              { label: c.demo[2], email: "leadnurse@angelsnursing.es", icon: UserCheck },
              { label: c.demo[3], email: "admin@angelsnursing.es", icon: Shield },
              { label: c.demo[4], email: "hr@angelsnursing.es", icon: TrendingUp },
              { label: c.demo[5], email: "elena.r@angels.es", icon: UserCheck },
              { label: c.demo[6], email: "billing@external.es", icon: Calculator },
            ].map((p) => (
              <button
                key={p.email}
                type="button"
                onClick={() => handleQuickSelect(p.email)}
                className="group flex items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-red-tint hover:bg-red-soft/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-soft text-red">
                  <p.icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold">{p.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] italic text-ink-mute">
            <Info className="h-3 w-3" /> {c.quickHint}
          </p>
        </div>
      )}

      <Link
        to="/appointment-request"
        className="group mt-8 flex w-full max-w-md items-center justify-center gap-3 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint"
      >
        <Heart className="h-4 w-4 text-red" fill="currentColor" strokeWidth={0} />
        <span className="text-sm font-semibold text-ink-soft">{c.patient}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-red-dark">
          {c.patientCta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>

      <p className="mt-10 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute">
        {c.legalFooter(new Date().getFullYear())}
      </p>
    </div>
  );
};

export default Login;
