const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');

const RANGE_DAYS = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

function startOfDayUtc(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

async function getDashboardSummary(range = '30d') {
  const days = RANGE_DAYS[range] || 30;
  const now = new Date();
  const since = startOfDayUtc(new Date(now.getTime() - (days - 1) * 86400000));
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const [
    totalServices,
    healthyServices,
    degradedDownServices,
    deploymentsInRange,
    deploymentsWeek,
    openIncidentsCount,
    openBySeverityRaw,
    resolvedInRange,
    recentIncidents,
    recentDeployments,
  ] = await Promise.all([
    Service.countDocuments(),
    Service.countDocuments({ status: 'healthy' }),
    Service.find({ status: { $in: ['degraded', 'down'] } })
      .sort({ status: -1, updatedAt: -1 })
      .limit(10)
      .lean(),
    Deployment.aggregate([
      { $match: { deployedAt: { $gte: since } } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$deployedAt' } },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
    ]),
    Deployment.countDocuments({ deployedAt: { $gte: weekAgo } }),
    Incident.countDocuments({ status: { $in: ['open', 'investigating'] } }),
    Incident.aggregate([
      { $match: { status: { $in: ['open', 'investigating'] } } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Incident.find({
      status: 'resolved',
      resolvedAt: { $gte: since },
    })
      .select('createdAt resolvedAt')
      .lean(),
    Incident.find()
      .populate('service', 'name environment')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Deployment.find()
      .populate('service', 'name environment')
      .sort({ deployedAt: -1 })
      .limit(5)
      .lean(),
  ]);

  // Build daily deployment time series and outcome totals.
  const dailyMap = new Map();
  const outcomes = { success: 0, failed: 0, rolled_back: 0 };

  for (let i = 0; i < days; i += 1) {
    const dayDate = new Date(since.getTime() + i * 86400000);
    const key = dayDate.toISOString().slice(0, 10);
    dailyMap.set(key, { date: key, success: 0, failed: 0, rolled_back: 0 });
  }

  for (const row of deploymentsInRange) {
    const { day, status } = row._id;
    if (!dailyMap.has(day)) {
      dailyMap.set(day, { date: day, success: 0, failed: 0, rolled_back: 0 });
    }
    dailyMap.get(day)[status] = (dailyMap.get(day)[status] || 0) + row.count;
    outcomes[status] = (outcomes[status] || 0) + row.count;
  }

  const deploymentsOverTime = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const totalDeploymentsInRange = outcomes.success + outcomes.failed + outcomes.rolled_back;
  const successRate =
    totalDeploymentsInRange > 0
      ? Number(((outcomes.success / totalDeploymentsInRange) * 100).toFixed(1))
      : 0;

  const platformHealthPercent =
    totalServices > 0 ? Math.round((healthyServices / totalServices) * 100) : 100;

  // Normalize open incidents by severity in a predictable order.
  const severityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const row of openBySeverityRaw) {
    severityCounts[row._id] = row.count;
  }
  const openIncidentsBySeverity = ['critical', 'high', 'medium', 'low'].map((severity) => ({
    severity,
    count: severityCounts[severity] || 0,
  }));

  // Compute MTTR trend (average hours to resolve per day where incidents resolved).
  const mttrBuckets = new Map();
  for (const inc of resolvedInRange) {
    if (!inc.resolvedAt || !inc.createdAt) continue;
    const hours = Math.max(0, (new Date(inc.resolvedAt) - new Date(inc.createdAt)) / 3600000);
    const day = new Date(inc.resolvedAt).toISOString().slice(0, 10);
    if (!mttrBuckets.has(day)) mttrBuckets.set(day, { sum: 0, count: 0 });
    const bucket = mttrBuckets.get(day);
    bucket.sum += hours;
    bucket.count += 1;
  }

  const mttrTrend = Array.from(mttrBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { sum, count }]) => ({
      date,
      hours: Number((sum / count).toFixed(2)),
    }));

  const outcomeBreakdown = [
    { name: 'success', value: outcomes.success },
    { name: 'failed', value: outcomes.failed },
    { name: 'rolled_back', value: outcomes.rolled_back },
  ];

  return {
    range,
    stats: {
      totalServices,
      deploymentsWeek,
      successRate,
      openIncidents: openIncidentsCount,
    },
    platformHealthPercent,
    deploymentsOverTime,
    outcomeBreakdown,
    openIncidentsBySeverity,
    mttrTrend,
    degradedServices: degradedDownServices,
    recentIncidents,
    recentDeployments,
  };
}

module.exports = { getDashboardSummary };
