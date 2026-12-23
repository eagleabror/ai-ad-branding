import { LEAD_STATUSES, PLANS, type LeadDto, type LeadStatus } from '@app/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.ts';

const LABELS: Record<LeadStatus, string> = {
  new: 'Yangi', contacted: 'Bogʻlanildi', won: 'Mijoz boʻldi', lost: 'Rad etdi',
};
interface Page { leads: LeadDto[]; next: string | null }

export function AdminLeads() {
  const [filter, setFilter] = useState<LeadStatus | ''>('');
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = useCallback(async (before: string | null) => {
    const id = ++requestId.current;
    setLoading(true);
    setError('');
    const query = new URLSearchParams({ ...(filter && { status: filter }), ...(before && { before }) });
    try {
      const data = await api<Page>('GET', `/admin/leads?${query}`);
      if (id !== requestId.current) return;
      setPage((old) => ({ next: data.next, leads: before && old ? [...old.leads, ...data.leads] : data.leads }));
    } catch (err) {
      if (id === requestId.current) setError((err as Error).message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filter]);
  useEffect(() => { setPage(null); void load(null); }, [load]);

  async function change(lead: LeadDto, status: LeadStatus) {
    setError('');
    try {
      const { lead: saved } = await api<{ lead: LeadDto }>('PATCH', `/admin/leads/${lead.id}`, { status });
      setPage((old) => old && { ...old, leads: old.leads.map((l) => (l.id === saved.id ? saved : l)) });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Arizalar</h1>
        <select className="input" aria-label="Holat boʻyicha saralash" value={filter} onChange={(e) => setFilter(e.target.value as LeadStatus | '')}>
          <option value="">Barchasi</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
        </select>
      </div>
      <p className="error" role="alert">{error}</p>
      {page?.leads.length === 0 && <p className="card muted">Hozircha ariza yoʻq.</p>}
      {!!page?.leads.length && (
        <div className="table"><table>
          <thead><tr><th>Telefon</th><th>Tarif</th><th>Manba</th><th>Sana</th><th>Holat</th></tr></thead>
          <tbody>
            {page.leads.map((lead) => (
              <tr key={lead.id}>
                <td><a href={`tel:+${lead.phone}`}>+{lead.phone}</a></td>
                <td>{PLANS.find((p) => p.code === lead.plan)?.name ?? '—'}</td>
                <td>{lead.source ?? '—'}</td>
                <td>{new Date(lead.createdAt).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>
                  <select className="input" aria-label={`+${lead.phone} holati`} value={lead.status} onChange={(e) => change(lead, e.target.value as LeadStatus)}>
                    {LEAD_STATUSES.map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      {loading && <p className="muted" role="status">Yuklanmoqda…</p>}
      {!loading && page?.next && <button className="btn" onClick={() => load(page.next)}>Yana koʻrsatish</button>}
    </>
  );
}
