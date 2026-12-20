const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { getDashboardSummary } = require('../services/dashboardService');

const summary = asyncHandler(async (req, res) => {
  const data = await getDashboardSummary(req.query.range);
  return sendSuccess(res, 200, data, 'Dashboard summary retrieved');
});

module.exports = { summary };
