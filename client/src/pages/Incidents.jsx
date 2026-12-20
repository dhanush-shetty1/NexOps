import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { api } from '../services/api';
import { formatDateTime } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/States';

export function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'high',
    service: '',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [incRes, svcRes] = await Promise.all([
        api.listIncidents({ status: statusFilter, limit: 50 }),
        api.listServices(),
      ]);
      setIncidents(incRes.items || []);
      setServices(svcRes || []);
      if (!form.service && svcRes?.[0]?._id) {
        setForm((f) => ({ ...f, service: svcRes[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [statusFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.createIncident(form);
      toast.success('Incident opened');
      setModalOpen(false);
      setForm((f) => ({ ...f, title: '', description: '' }));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const tabs = [
    { label: 'All', value: '' },
    { label: 'Open', value: 'open' },
    { label: 'Investigating', value: 'investigating' },
    { label: 'Resolved', value: 'resolved' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Incidents</h1>
          <p className="text-sm text-text-secondary">
            Track outages from open to investigating to resolved.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Open incident
        </Button>
      </div>

      <div className="inline-flex p-1 rounded-md bg-surface-inset border border-border-subtle gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`h-8 px-3 rounded-sm text-xs font-medium transition ${
              statusFilter === tab.value
                ? 'bg-surface-elevated text-text-primary border border-border'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading ? (
        <Skeleton className="h-64" />
      ) : incidents.length === 0 ? (
        <Card>
          <EmptyState
            title="No incidents found"
            description="Everything looks calm right now."
            actionLabel="Open incident"
            onAction={() => setModalOpen(true)}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <Link key={inc._id} to={`/incidents/${inc._id}`} className="block">
              <Card className="hover:border-border-strong transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-base font-semibold text-text-primary truncate">{inc.title}</div>
                  <div className="text-xs text-text-muted font-mono mt-1">
                    {inc.service?.name || 'Unknown'} · {formatDateTime(inc.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge value={inc.severity} />
                  <Badge value={inc.status} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Open incident" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Service *</label>
              <select
                required
                value={form.service}
                onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              >
                {services.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value }))}
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full p-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Open incident</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
