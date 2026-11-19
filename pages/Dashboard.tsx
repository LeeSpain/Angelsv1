import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Briefcase, CalendarCheck, CalendarDays, ArrowRight, Phone, ShieldCheck, Plane, Receipt, Wallet } from "lucide-react";
import { Client, Shift, Staff, User, Invoice, Expense, LeaveRequest } from "../types";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { STAFF_REGIONS, displayRegion } from "../config/regions";
import { getApplicationReminder } from "../config/recruitment";
import DashboardPage from "../components/dashboard/DashboardPage";

const copy = {
  en: {
    hello: (n: string) => `Hello, ${n}`,
    sub: "What needs you today.",
    needs: "Needs you now",
    enquiries: "New price enquiries",
    enquiriesHint: "Last 7 days",
    applications: "Job applications to read",
    applicationsHint: (n: number) => (n > 0 ? `${n} waiting longer than 2 working days` : "None overdue"),
    requests: "Booking requests",
    requestsHint: "Assessments and requests from the website",
    visits: "Visits today",
    visitsHint: "From the rota",
    latestEnquiries: "Latest price enquiries",
    latestApplications: "Latest job applications",
    todaysVisits: "Today's visits",
    areas: "Clients by area",
    none: "Nothing here yet. It appears as soon as someone uses the website.",
    noVisits: "No visits on the rota today.",
    open: "Open",
    clients: (n: number) => `${n} client${n === 1 ? "" : "s"}`,
    soon: "Wants care",
    staffCheck: "Staff to check", staffCheckHint: "Documents or compliance need attention",
    leave: "Leave requests", leaveHint: "Waiting for a decision",
    overdueInv: "Overdue invoices", overdueInvHint: "Sample data until Supabase",
    expenses: "Expenses to approve", expensesHint: "Sample data until Supabase",
    latestStaff: "Staff needing attention", allGood: "Everyone is up to date.",
    teamTitle: (n: string) => `Hello, ${n}`, teamSub: "Your team, applications and leave.",
    moneySub: "Invoices, expenses and VAT.",
    careSub: "Today's visits and your clients.",
    statuses: { received: "Received", read: "Read", called: "Called", meeting: "Meeting", offered: "Offered", joining: "Joining", cleared: "Cleared to start", closed: "Closed" } as Record<string, string>,
  },
  es: {
    hello: (n: string) => `Hola, ${n}`,
    sub: "Lo que te necesita hoy.",
    needs: "Te necesita ahora",
    enquiries: "Consultas de precios nuevas",
    enquiriesHint: "Últimos 7 días",
    applications: "Solicitudes de empleo por leer",
    applicationsHint: (n: number) => (n > 0 ? `${n} esperando más de 2 días laborables` : "Ninguna atrasada"),
    requests: "Solicitudes de cita",
    requestsHint: "Valoraciones y solicitudes desde la web",
    visits: "Visitas de hoy",
    visitsHint: "Del cuadrante",
    latestEnquiries: "Últimas consultas de precios",
    latestApplications: "Últimas solicitudes de empleo",
    todaysVisits: "Visitas de hoy",
    areas: "Clientes por zona",
    none: "Aún no hay nada. Aparece en cuanto alguien use la web.",
    noVisits: "No hay visitas en el cuadrante hoy.",
    open: "Abrir",
    clients: (n: number) => `${n} cliente${n === 1 ? "" : "s"}`,
    soon: "Quiere cuidados",
    staffCheck: "Personal a revisar", staffCheckHint: "Documentos o cumplimiento por atender",
    leave: "Solicitudes de permiso", leaveHint: "Esperando decisión",
    overdueInv: "Facturas vencidas", overdueInvHint: "Datos de muestra hasta Supabase",
    expenses: "Gastos por aprobar", expensesHint: "Datos de muestra hasta Supabase",
    latestStaff: "Personal que necesita atención", allGood: "Todo el mundo está al día.",
    teamTitle: (n: string) => `Hola, ${n}`, teamSub: "Tu equipo, solicitudes y permisos.",
    moneySub: "Facturas, gastos e IVA.",
    careSub: "Las visitas de hoy y tus clientes.",
    statuses: { received: "Recibida", read: "Leída", called: "Llamada", meeting: "Reunión", offered: "Oferta", joining: "Incorporación", cleared: "Lista para empezar", closed: "Cerrada" } as Record<string, string>,
  },
};

const card = "rounded-2xl border border-line bg-white p-5 shadow-soft";

const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const c = copy[language === "es" ? "es" : "en"];
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    (async () => {
      const [e, a, r, s, cl, st, inv, ex, lv] = await Promise.all([
        api.priceRequest.list(),
        api.application.list(),
        api.appointment.list(),
        api.shifts.list(),
        api.clients.list(),
        api.staff.list(),
        api.invoices.list(),
        api.expenses.list(),
        api.leaveRequests.list(),
      ]);
      setEnquiries(e); setApplications(a); setRequests(r); setShifts(s); setClients(cl);
      setStaff(st); setInvoices(inv); setExpenses(ex); setLeave(lv);
    })();
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const recentEnquiries = enquiries.filter((x) => new Date(x.createdAt).getTime() >= weekAgo);
  const unread = applications.filter((a) => a.status === "received");
  const overdue = unread.filter((a) => getApplicationReminder(a).remindLeadNurse).length;
  const todaysVisits = shifts.filter((s) => s.date === today);
  const clientName = (id: string) => {
    const cl = clients.find((x) => x.id === id);
    return cl ? `${cl.firstName} ${cl.lastName}` : "—";
  };
  const byArea = useMemo(
    () => STAFF_REGIONS.map((r) => ({ r, n: clients.filter((x) => displayRegion(x.region) === r).length })),
    [clients]
  );
  const first = (user.name || "").split(" ")[0] || "there";
  const dateLabel = new Date().toLocaleDateString(language === "es" ? "es-ES" : "en-GB", { weekday: "long", day: "numeric", month: "long" });

  const role = user.role;
  const group: "admin" | "hr" | "money" | "care" =
    role === "hr_finance" ? "hr" : role === "accountant" ? "money" :
    ["lead_nurse", "scheduler", "regional_manager", "nurse", "carer"].includes(role) ? "care" : "admin";
  const staffToCheck = staff.filter((x: any) => x.complianceStatus && x.complianceStatus !== "Compliant");
  const pendingLeave = leave.filter((l: any) => String(l.status).toLowerCase() === "pending");
  const overdueInvoices = invoices.filter((i) => i.status === "Overdue");
  const pendingExpenses = expenses.filter((x: any) => x.status === "Submitted");

  const enquiryTile = { icon: Inbox, label: c.enquiries, hint: c.enquiriesHint, n: recentEnquiries.length, to: "/dashboard", warn: false };
  const appTile = { icon: Briefcase, label: c.applications, hint: c.applicationsHint(overdue), n: unread.length, to: "/applications", warn: overdue > 0 };
  const requestTile = { icon: CalendarCheck, label: c.requests, hint: c.requestsHint, n: requests.length, to: "/dashboard", warn: false };
  const visitTile = { icon: CalendarDays, label: c.visits, hint: c.visitsHint, n: todaysVisits.length, to: "/schedule", warn: false };
  const staffTile = { icon: ShieldCheck, label: c.staffCheck, hint: c.staffCheckHint, n: staffToCheck.length, to: "/hr-personnel", warn: staffToCheck.length > 0 };
  const leaveTile = { icon: Plane, label: c.leave, hint: c.leaveHint, n: pendingLeave.length, to: "/hr-personnel", warn: false };
  const invTile = { icon: Receipt, label: c.overdueInv, hint: c.overdueInvHint, n: overdueInvoices.length, to: "/finance-roi", warn: false };
  const expTile = { icon: Wallet, label: c.expenses, hint: c.expensesHint, n: pendingExpenses.length, to: "/finance-roi", warn: false };

  const tiles = {
    admin: [enquiryTile, appTile, requestTile, visitTile],
    hr: [appTile, staffTile, leaveTile, visitTile],
    money: [invTile, expTile, enquiryTile, requestTile],
    care: [visitTile, requestTile, appTile, staffTile],
  }[group];
  const subtitleText = group === "hr" ? c.teamSub : group === "money" ? c.moneySub : group === "care" ? c.careSub : c.sub;

  return (
    <DashboardPage title={c.hello(first)} subtitle={`${dateLabel}. ${subtitleText}`}>
      <section aria-label={c.needs} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className={`${card} group transition-all hover:-translate-y-0.5 hover:border-red-tint ${t.warn ? "border-red-tint" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-soft text-red"><t.icon className="h-5 w-5" /></span>
              <ArrowRight className="h-4 w-4 text-ink-mute transition-transform group-hover:translate-x-1" />
            </div>
            <div className="mt-4 text-4xl font-extrabold tracking-tight">{t.n}</div>
            <div className="mt-1 text-sm font-bold">{t.label}</div>
            <div className={`mt-0.5 text-xs ${t.warn ? "font-semibold text-red-dark" : "text-ink-mute"}`}>{t.hint}</div>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {group === "admin" && <section className={card}>
          <h2 className="text-lg font-bold">{c.latestEnquiries}</h2>
          {enquiries.length === 0 ? <p className="mt-3 text-sm text-ink-mute">{c.none}</p> : (
            <ul className="mt-3 divide-y divide-line">
              {[...enquiries].reverse().slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <div className="font-semibold">{e.fullName}</div>
                    <div className="text-xs text-ink-mute">{e.area} · {e.careType} · {e.when}</div>
                  </div>
                  <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-bold hover:border-red-tint"><Phone className="h-3.5 w-3.5" /> {e.phone}</a>
                </li>
              ))}
            </ul>
          )}
        </section>}

        {(group === "admin" || group === "hr") && <section className={card}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{c.latestApplications}</h2>
            <Link to="/applications" className="text-sm font-bold text-red-dark hover:underline">{c.open}</Link>
          </div>
          {applications.length === 0 ? <p className="mt-3 text-sm text-ink-mute">{c.none}</p> : (
            <ul className="mt-3 divide-y divide-line">
              {[...applications].reverse().slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <div className="font-semibold">{a.fullName}</div>
                    <div className="text-xs text-ink-mute">{a.role} · {a.area}</div>
                  </div>
                  <span className="rounded-full bg-red-soft px-3 py-1 text-xs font-bold text-red-dark">{c.statuses[a.status] || a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>}

        {group !== "money" && <section className={card}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{c.todaysVisits}</h2>
            <Link to="/schedule" className="text-sm font-bold text-red-dark hover:underline">{c.open}</Link>
          </div>
          {todaysVisits.length === 0 ? <p className="mt-3 text-sm text-ink-mute">{c.noVisits}</p> : (
            <ul className="mt-3 divide-y divide-line">
              {todaysVisits.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-semibold">{clientName(s.clientId)}</span>
                  <span className="text-ink-mute">{s.startTime}–{s.endTime}</span>
                </li>
              ))}
            </ul>
          )}
        </section>}

        {(group === "admin" || group === "care") && <section className={card}>
          <h2 className="text-lg font-bold">{c.areas}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {byArea.map(({ r, n }) => (
              <li key={r} className="rounded-xl bg-page p-4">
                <div className="text-sm font-bold">{r}</div>
                <div className="mt-1 text-xs text-ink-mute">{c.clients(n)}</div>
              </li>
            ))}
          </ul>
        </section>}

        {(group === "hr" || group === "care") && (
          <section className={card}>
            <h2 className="text-lg font-bold">{c.latestStaff}</h2>
            {staffToCheck.length === 0 ? <p className="mt-3 text-sm text-ink-mute">{c.allGood}</p> : (
              <ul className="mt-3 divide-y divide-line">
                {staffToCheck.slice(0, 6).map((x: any) => (
                  <li key={x.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="font-semibold">{x.firstName} {x.lastName}</span>
                    <span className="rounded-full bg-red-soft px-3 py-1 text-xs font-bold text-red-dark">{x.complianceStatus}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {group === "money" && (
          <section className={card}>
            <h2 className="text-lg font-bold">{c.overdueInv}</h2>
            <p className="mt-1 text-xs text-ink-mute">{c.overdueInvHint}</p>
            {overdueInvoices.length === 0 ? <p className="mt-3 text-sm text-ink-mute">{c.allGood}</p> : (
              <ul className="mt-3 divide-y divide-line">
                {overdueInvoices.slice(0, 6).map((i) => (
                  <li key={i.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="font-semibold">{i.number} · {i.clientName}</span>
                    <span className="text-ink-mute">€{i.total}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </DashboardPage>
  );
};

export default Dashboard;
