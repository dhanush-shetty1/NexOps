import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { formatDateTime } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState, Skeleton } from '../components/ui/States';

const STEPS = ['open', 'investigating', 'resolved'];
const NEXT_STATUS = {
  open: 'investigating',
  investigating: 'resolved',
  resolved: null,
};

export function IncidentDetail() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getIncident(id);
      setIncident(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleAdvance() {
    const next = NEXT_STATUS[incident.status];
    if (!next) return;
    try {
      const updated = await api.updateIncident(id, { status: next });
      setIncident(updated);
      toast.success(`Status moved to ${next}`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      const updated = await api.addIncidentNote(id, note.trim());
      setIncident(updated);
      setNote('');
      toast.success('Timeline note added');
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <Skeleton className="h-80" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!incident) return null;

  const currentIdx = STEPS.indexOf(incident.status);
  const nextStatus = NEXT_STATUS[incident.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to incidents
          </Link>
          <h1 className="text-2xl font-semibold text-text-primary">{incident.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge value={incident.severity} />
            <Badge value={incident.status} />
          </div>
        </div>
        {nextStatus && (
          <Button onClick={handleAdvance}>Mark as {nextStatus}</Button>
        )}
      </div>

      <Card title="Status progression">
        <div className="flex items-center justify-between gap-4">
          {STEPS.map((step, idx) => {
            const done = idx < currentIdx;
            const current = idx === currentIdx;
            return (
              <div key={step} className="flex-1 flex items-center gap-2">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold border ${
                    done
                      ? 'bg-data-green/15 border-data-green/40 text-data-green'
                      : current
                        ? 'bg-brand-soft border-brand text-brand shadow-glow'
                        : 'bg-surface-elevated border-border text-text-muted'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </div>
                <span
                  className={`text-sm capitalize ${current ? 'text-text-primary font-semibold' : 'text-text-muted'}`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          <Card title="Description">
            <p className="text-sm text-text-secondary whitespace-pre-wrap">{incident.description}</p>
          </Card>

          <Card title="Timeline">
            <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2 mb-6">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add an investigation update..."
                className="flex-1 h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary placeholder:text-text-muted"
              />
              <Button type="submit">Add note</Button>
            </form>
            <ol className="space-y-4 border-l-2 border-border pl-4">
              {(incident.timeline || []).map((entry, idx) => (
                <li key={entry._id || idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand" />
                  <div className="text-xs font-mono text-text-muted">
                    {formatDateTime(entry.createdAt)}
                  </div>
                  <div className="text-sm text-text-primary mt-0.5">{entry.message}</div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card title="Details">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-text-muted">Service</dt>
                <dd className="font-mono text-text-primary mt-0.5">
                  {incident.service?.name || 'Unknown'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-muted">Opened</dt>
                <dd className="font-mono text-text-primary mt-0.5">
                  {formatDateTime(incident.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-muted">Resolved</dt>
                <dd className="font-mono text-text-primary mt-0.5">
                  {formatDateTime(incident.resolvedAt)}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
