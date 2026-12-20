import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { api } from '../services/api';
import { formatDateTime } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/States';

export function Deployments() {
  const [deployments, setDeployments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    service: '',
    version: '',
    environment: 'production',
    deployedBy: 'Dhanush',
    status: 'success',
    notes: '',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [depRes, svcRes] = await Promise.all([
        api.listDeployments({ limit: 50 }),
        api.listServices(),
      ]);
      setDeployments(depRes.items || []);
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
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await api.createDeployment(form);
      toast.success('Deployment logged');
      setModalOpen(false);
      setForm((f) => ({ ...f, version: '', notes: '' }));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Deployments</h1>
          <p className="text-sm text-text-secondary">Release history across all services and environments.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Log deployment
        </Button>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading ? (
        <Skeleton className="h-64" />
      ) : deployments.length === 0 ? (
        <Card>
          <EmptyState
            title="No deployments logged"
            description="Record a deployment to track success rates and rollout trends."
            actionLabel="Log deployment"
            onAction={() => setModalOpen(true)}
          />
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-raised border-b border-border text-[11px] uppercase tracking-wider text-text-muted">
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Environment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Deployed by</th>
                  <th className="py-3 px-4">Deployed at</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {deployments.map((dep) => (
                  <tr key={dep._id} className="hover:bg-surface-hover">
                    <td className="py-3 px-4 font-medium text-text-primary">
                      {dep.service?.name || 'Unknown'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs px-2 py-1 rounded bg-surface-inset border border-border-subtle text-text-primary">
                        {dep.version}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge value={dep.environment} />
                    </td>
                    <td className="py-3 px-4">
                      <Badge value={dep.status} />
                    </td>
                    <td className="py-3 px-4 text-text-secondary">{dep.deployedBy}</td>
                    <td className="py-3 px-4 font-mono text-xs text-text-muted whitespace-nowrap">
                      {formatDateTime(dep.deployedAt)}
                    </td>
                    <td className="py-3 px-4 text-text-secondary max-w-xs truncate">{dep.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} title="Log deployment" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Version *</label>
              <input
                required
                value={form.version}
                onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
                placeholder="v2.5.0"
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Deployed by *</label>
              <input
                required
                value={form.deployedBy}
                onChange={(e) => setForm((f) => ({ ...f, deployedBy: e.target.value }))}
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Environment</label>
              <select
                value={form.environment}
                onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value }))}
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              >
                <option value="dev">Dev</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              >
                <option value="success">Success</option>
                <option value="failed">Failed</option>
                <option value="rolled_back">Rolled back</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="w-full p-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Log deployment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
