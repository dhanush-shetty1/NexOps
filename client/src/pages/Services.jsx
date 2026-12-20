import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/States';

const EMPTY_FORM = {
  name: '',
  description: '',
  environment: 'production',
  owner: '',
  repoUrl: '',
  status: 'healthy',
};

export function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', environment: '', status: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const list = await api.listServices(filters);
      setServices(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [filters.environment, filters.status]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.owner.trim()) {
      toast.error('Name and owner are required');
      return;
    }
    setSaving(true);
    try {
      await api.createService(form);
      toast.success('Service created');
      setForm(EMPTY_FORM);
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(svc) {
    try {
      await api.deleteService(svc._id);
      toast.success(`Deleted ${svc.name}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Services</h1>
          <p className="text-sm text-text-secondary">Manage tracked microservices and health status.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add service
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search services..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          className="h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary placeholder:text-text-muted min-w-[220px]"
        />
        <select
          aria-label="Filter environment"
          value={filters.environment}
          onChange={(e) => setFilters((f) => ({ ...f, environment: e.target.value }))}
          className="h-10 px-3 rounded-md bg-surface-base border border-border text-sm text-text-primary"
        >
          <option value="">All environments</option>
          <option value="dev">Dev</option>
          <option value="staging">Staging</option>
          <option value="production">Production</option>
        </select>
        <select
          aria-label="Filter status"
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          className="h-10 px-3 rounded-md bg-surface-base border border-border text-sm text-text-primary"
        >
          <option value="">All statuses</option>
          <option value="healthy">Healthy</option>
          <option value="degraded">Degraded</option>
          <option value="down">Down</option>
        </select>
        <Button variant="secondary" onClick={load}>
          Search
        </Button>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : services.length === 0 ? (
        <Card>
          <EmptyState
            title="No services found"
            description="Create your first service to start tracking deployments and incidents."
            actionLabel="Add service"
            onAction={() => setModalOpen(true)}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((svc) => (
            <Card key={svc._id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-text-primary font-mono">{svc.name}</h2>
                  <button
                    type="button"
                    aria-label={`Delete ${svc.name}`}
                    onClick={() => handleDelete(svc)}
                    className="h-8 w-8 rounded-md flex items-center justify-center text-text-muted hover:text-data-red hover:bg-data-red/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-text-muted mt-1">{svc.owner}</p>
                {svc.description && (
                  <p className="text-sm text-text-secondary mt-2 line-clamp-2">{svc.description}</p>
                )}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                <Badge value={svc.status} />
                <Badge value={svc.environment} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title="Add service" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              placeholder="auth-api"
            />
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Owner / Team *</label>
            <input
              required
              value={form.owner}
              onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
              placeholder="Platform Team"
            />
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
                <option value="healthy">Healthy</option>
                <option value="degraded">Degraded</option>
                <option value="down">Down</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Repository URL</label>
            <input
              value={form.repoUrl}
              onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary font-mono"
              placeholder="https://github.com/org/repo"
            />
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full p-3 rounded-md bg-surface-inset border border-border text-sm text-text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Create service'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
