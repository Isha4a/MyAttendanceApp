const {
  calculatePercentage,
  calculateDeficit,
  calculateSurplus,
  buildPredictorReport,
} = require('./predictorService');

describe('predictorService', () => {
  test('percentage calculation', () => {
    expect(calculatePercentage(30, 40)).toBe(75);
    expect(calculatePercentage(0, 0)).toBe(100);
  });

  test('deficit: student below 75% needs correct number of classes', () => {
    // present=20, total=30 -> 66.67%, needs to reach 75%
    // x = ceil((0.75*30 - 20)/0.25) = ceil(2.5/0.25) = 10
    expect(calculateDeficit(20, 30)).toBe(10);
    // already at/above target -> 0
    expect(calculateDeficit(30, 40)).toBe(0);
  });

  test('surplus: student above 75% can safely skip correct number of classes', () => {
    // present=30, total=30 -> 100%
    // y = floor(30/0.75 - 30) = floor(40-30) = 10
    expect(calculateSurplus(30, 30)).toBe(10);
  });

  test('buildPredictorReport flags unachievable recovery', () => {
    const report = buildPredictorReport({
      present: 5,
      total: 30, // 16.7%
      futureSessions: [{ scheduledAt: new Date(), status: 'SCHEDULED' }], // only 1 left
      holidays: [],
    });
    expect(report.status).toBe('DEFICIT');
    expect(report.achievable).toBe(false);
  });
});
