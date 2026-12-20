import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Server, ShieldCheck, Siren } from 'lucide-react';
import { api } from '../services/api';
import { formatDateTime } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, StatCard } from '../components/ui/Card';
import { ErrorState, Skeleton } from '../components/ui/States';
import { DeploymentsChart } from '../components/charts/DeploymentsChart';
import { OutcomeDonut } from '../components/charts/OutcomeDonut';
import { SeverityBars } from '../components/charts/SeverityBars';
import { MttrChart } from '../components/charts/MttrChart';

export function Dashboard() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(selectedRange = range) {
    setLoading(true);
    setError('');
    try {
      const summary = await api.getDashboard(selectedRange);
      setData(summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(range);
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-secondary">
            Live overview of services, deployments, and active incidents.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-10 px-3 rounded-md bg-surface-base border border-border text-sm text-text-primary"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Link to="/deployments">
            <Button>New deployment</Button>
          </Link>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={() => load(range)} />}

      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              label="Total services"
              value={data.stats.totalServices}
              caption={`${data.platformHealthPercent}% healthy`}
              icon={Server}
              accentClass="text-brand bg-brand-soft"
            />
            <StatCard
              label="Deployments"
              value={data.stats.deploymentsWeek}
              caption="Last 7 days"
              icon={Rocket}
              accentClass="text-data-blue bg-data-blue/15"
            />
            <StatCard
              label="Success rate"
              value={`${data.stats.successRate}%`}
              caption={`Selected range (${data.range})`}
              icon={ShieldCheck}
              accentClass="text-data-green bg-data-green/15"
            />
            <StatCard
              label="Open incidents"
              value={data.stats.openIncidents}
              caption="Needs attention"
              icon={Siren}
              accentClass="text-data-red bg-data-red/15"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <Card title="Deployments over time" className="xl:col-span-8">
              <DeploymentsChart data={data.deploymentsOverTime} />
            </Card>
            <Card title="Deployment outcomes" className="xl:col-span-4">
              <OutcomeDonut data={data.outcomeBreakdown} />
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <Card title="Mean time to resolve" subtitle="Average hours per day" className="xl:col-span-8">
              <MttrChart data={data.mttrTrend} />
            </Card>
            <Card title="Open incidents by severity" className="xl:col-span-4">
              <SeverityBars data={data.openIncidentsBySeverity} />
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card title="Degraded / down services">
              {data.degradedServices.length === 0 ? (
                <p className="text-sm text-text-muted py-4">All services are healthy.</p>
              ) : (
                <div className="divide-y divide-border-subtle">
                  {data.degradedServices.map((svc) => (
                    <div key={svc._id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-text-primary">{svc.name}</div>
                        <div className="text-xs text-text-muted">{svc.owner}</div>
                      </div>
                      <Badge value={svc.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title="Recent incidents">
              {data.recentIncidents.length === 0 ? (
                <p className="text-sm text-text-muted py-4">No incidents logged yet.</p>
              ) : (
                <div className="divide-y divide-border-subtle">
                  {data.recentIncidents.map((inc) => (
                    <Link
                      key={inc._id}
                      to={`/incidents/${inc._id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-surface-hover rounded-md px-2 -mx-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-text-primary truncate">
                          {inc.title}
                        </div>
                        <div className="text-xs text-text-muted font-mono">
                          {inc.service?.name || 'Unknown'} · {formatDateTime(inc.createdAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge value={inc.severity} />
                        <Badge value={inc.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
