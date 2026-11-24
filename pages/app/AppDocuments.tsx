import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { getMockCentralDocuments } from '../../services/mockData';
import { CentralDocument } from '../../types';
import { displayRegion } from '../../config/regions';
import { Chip, Empty, FilterPills, PageHead, card, fmtDate, tdCls, thCls } from '../../components/app/ui';

/**
 * Documents: company policies and files. Replaces the old "Documents" screen
 * (pages/Documents.tsx). Lists what services/api.ts holds; when that is empty it shows the two
 * demo entries, labelled as examples. There is no file store yet, so nothing can be uploaded,
 * opened or signed here: that arrives with the documents phase.
 */

const copy = {
  en: {
    title: 'Documents,', accent: 'policies and files', sub: 'Company policies, handbooks and forms that staff need.',
    all: 'All', cols: ['Document', 'Category', 'Region', 'Date', 'Status'], group: 'Category',
    st: { Verified: 'Approved', Pending: 'To approve' } as Record<string, string>, allRegions: 'All regions',
    cat: { policies: 'Policies', forms: 'Forms', contracts: 'Contracts', training: 'Training' } as Record<string, string>,
    example: 'These two entries are examples. No real files are stored yet.', none: 'No documents in this group.',
    later: 'Uploading, opening and signing documents arrive with the documents phase, once there is a secure file store.',
  },
  es: {
    title: 'Documentos,', accent: 'políticas y archivos', sub: 'Políticas, manuales y formularios de la empresa que necesita el personal.',
    all: 'Todos', cols: ['Documento', 'Categoría', 'Zona', 'Fecha', 'Estado'], group: 'Categoría',
    st: { Verified: 'Aprobado', Pending: 'Por aprobar' } as Record<string, string>, allRegions: 'Todas las zonas',
    cat: { policies: 'Políticas', forms: 'Formularios', contracts: 'Contratos', training: 'Formación' } as Record<string, string>,
    example: 'Estas dos entradas son ejemplos. Aún no se guarda ningún archivo real.', none: 'No hay documentos en este grupo.',
    later: 'Subir, abrir y firmar documentos llega con la fase de documentos, cuando haya un almacén de archivos seguro.',
  },
};

const AppDocuments: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [docs, setDocs] = useState<CentralDocument[]>([]);
  const [example, setExample] = useState(false);
  const [cat, setCat] = useState(0);

  useEffect(() => {
    api.documents.list('').then((list) => {
      if (list.length) { setDocs(list); setExample(false); } else { setDocs(getMockCentralDocuments()); setExample(true); }
    }).catch(() => { setDocs(getMockCentralDocuments()); setExample(true); });
  }, []);

  const keys = Array.from(new Set(docs.map((d) => d.categoryKey || d.category)));
  const rows = cat === 0 ? docs : docs.filter((d) => (d.categoryKey || d.category) === keys[cat - 1]);
  const catLabel = (k: string) => c.cat[k] || k;

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub} />
      {example && <p className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft px-4 py-3 font-semibold text-status-due">{c.example}</p>}
      <FilterPills label={c.group} options={[c.all, ...keys.map(catLabel)]} value={cat} onChange={setCat} />
      <section className={card}>
        {rows.length === 0 ? <Empty>{c.none}</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead><tr className="border-b border-line">{c.cols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td className={tdCls}><div className="font-semibold">{d.title || d.name}</div><div className="text-sm text-ink-soft">{d.type} · {Math.round(d.size / 1024)} KB</div></td>
                    <td className={tdCls}>{catLabel(d.categoryKey || d.category)}</td>
                    <td className={tdCls}>{d.region === 'All' ? c.allRegions : displayRegion(d.region)}</td>
                    <td className={`${tdCls} tabular-nums`}>{fmtDate(d.date, lang)}</td>
                    <td className={tdCls}><Chip tone={d.status === 'Verified' ? 'ok' : 'due'}>{c.st[d.status] || d.status}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="text-sm text-ink-mute">{c.later}</p>
    </>
  );
};

export default AppDocuments;
