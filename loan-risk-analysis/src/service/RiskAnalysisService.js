// service/RiskAnalysisService.js
// Replaces RiskAnalysisService.java (@Service + @Cacheable + @Value)

const NodeCache = require('node-cache');
const { AnalysisKey, RecommendationType, RiskCategory } = require('../enums');
const config = require('../config/appConfig');

// Mirrors Caffeine cache: maximumSize=500, expireAfterWrite=600s
const cache = new NodeCache({
  maxKeys: config.cache.maxSize,
  stdTTL: config.cache.ttlSeconds,
});

const {
  low: LOW_THRESHOLD,
  medium: MEDIUM_THRESHOLD,
  high: HIGH_THRESHOLD,
} = config.batch.risk.thresholds;

const {
  creditScore: CREDIT_SCORE_WEIGHT,
  income: INCOME_WEIGHT,
  debtRatio: DEBT_RATIO_WEIGHT,
  paymentHistory: PAYMENT_HISTORY_WEIGHT,
} = config.batch.risk.weights;

// ── private helpers (mirror private methods in Java class) ─────────────────

function calculateBaseScore(data) {
  const normalizedCreditScore = (data.creditScore / 850.0) * 100;
  return normalizedCreditScore * CREDIT_SCORE_WEIGHT;
}

function calculateIncomeRiskFactor(data) {
  const normalizedIncome = Math.min(data.income / 200000.0, 1.0);
  return (1.0 - normalizedIncome) * INCOME_WEIGHT;
}

function calculateDebtRiskFactor(data) {
  const normalizedDebtRatio = Math.min(data.debtToIncomeRatio / 100.0, 1.0);
  return normalizedDebtRatio * DEBT_RATIO_WEIGHT;
}

function calculatePaymentRiskFactor(data) {
  const normalizedPaymentHistory = data.paymentHistory / 100.0;
  return (1.0 - normalizedPaymentHistory) * PAYMENT_HISTORY_WEIGHT;
}

function calculateFinalScore(baseScore, incomeRisk, debtRisk, paymentRisk) {
  const riskScore = baseScore - (incomeRisk + debtRisk + paymentRisk) * 100;
  return Math.max(0, Math.min(100, riskScore));
}

function determineRiskCategory(finalScore) {
  if (finalScore >= LOW_THRESHOLD) return RiskCategory.LOW;
  if (finalScore >= MEDIUM_THRESHOLD) return RiskCategory.MEDIUM;
  if (finalScore >= HIGH_THRESHOLD) return RiskCategory.HIGH;
  return RiskCategory.VERY_HIGH;
}

function calculateDefaultProbability(finalScore) {
  return 1.0 / (1.0 + Math.exp((finalScore - 50) / 10));
}

function generateRecommendations(analysis) {
  const recommendations = {};
  const riskCategory = analysis[AnalysisKey.RISK_CATEGORY];
  const defaultProbability = analysis[AnalysisKey.DEFAULT_PROBABILITY];

  switch (riskCategory) {
    case RiskCategory.LOW:
      recommendations[RecommendationType.CREDIT_LIMIT] = 'Increase credit limit';
      recommendations[RecommendationType.INTEREST_RATE] = 'Offer preferential rate';
      recommendations[RecommendationType.TERMS] = 'Flexible terms';
      break;
    case RiskCategory.MEDIUM:
      recommendations[RecommendationType.CREDIT_LIMIT] = 'Maintain current limit';
      recommendations[RecommendationType.INTEREST_RATE] = 'Standard rate';
      recommendations[RecommendationType.TERMS] = 'Standard terms';
      break;
    case RiskCategory.HIGH:
      recommendations[RecommendationType.CREDIT_LIMIT] = 'Reduce credit limit';
      recommendations[RecommendationType.INTEREST_RATE] = 'Higher rate';
      recommendations[RecommendationType.TERMS] = 'Stricter terms';
      break;
    case RiskCategory.VERY_HIGH:
      recommendations[RecommendationType.CREDIT_LIMIT] = 'Reject application';
      recommendations[RecommendationType.INTEREST_RATE] = 'Not applicable';
      recommendations[RecommendationType.TERMS] = 'Not applicable';
      break;
  }

  if (analysis[AnalysisKey.INCOME_RISK_FACTOR] > 0.7) {
    recommendations[RecommendationType.INCOME] = 'Request additional income proof';
  }
  if (analysis[AnalysisKey.DEBT_RISK_FACTOR] > 0.7) {
    recommendations[RecommendationType.DEBT] = 'Recommend debt reduction';
  }
  if (analysis[AnalysisKey.PAYMENT_RISK_FACTOR] > 0.7) {
    recommendations[RecommendationType.PAYMENT] = 'Suggest structured payment plan';
  }

  return recommendations;
}

// ── public API (mirrors @Cacheable analyzeRisk()) ─────────────────────────

function analyzeRisk(creditRiskData) {
  const cacheKey = `risk_${creditRiskData.customerId}`;
  const cached = cache.get(cacheKey);
  if (cached !== undefined) return cached;

  const baseScore = calculateBaseScore(creditRiskData);
  const incomeRiskFactor = calculateIncomeRiskFactor(creditRiskData);
  const debtRiskFactor = calculateDebtRiskFactor(creditRiskData);
  const paymentRiskFactor = calculatePaymentRiskFactor(creditRiskData);
  const finalScore = calculateFinalScore(baseScore, incomeRiskFactor, debtRiskFactor, paymentRiskFactor);
  const riskCategory = determineRiskCategory(finalScore);
  const defaultProbability = calculateDefaultProbability(finalScore);

  const analysis = {
    [AnalysisKey.BASE_SCORE]: baseScore,
    [AnalysisKey.INCOME_RISK_FACTOR]: incomeRiskFactor,
    [AnalysisKey.DEBT_RISK_FACTOR]: debtRiskFactor,
    [AnalysisKey.PAYMENT_RISK_FACTOR]: paymentRiskFactor,
    [AnalysisKey.FINAL_SCORE]: finalScore,
    [AnalysisKey.RISK_CATEGORY]: riskCategory,
    [AnalysisKey.DEFAULT_PROBABILITY]: defaultProbability,
  };

  analysis[AnalysisKey.RECOMMENDATIONS] = generateRecommendations(analysis);

  cache.set(cacheKey, analysis);
  return analysis;
}

module.exports = { analyzeRisk };
