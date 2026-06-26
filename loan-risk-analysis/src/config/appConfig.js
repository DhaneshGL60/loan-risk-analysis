// config/appConfig.js — replaces application.yml
// Values read from environment variables (set in .env or Docker env)

module.exports = {
  db: {
    url: process.env.DB_URL || 'postgres://localhost:5432/creditrisk',
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  },
  batch: {
    chunkSize: 10,
    input: {
      file: process.env.INPUT_FILE || 'src/main/resources/input/credit-risk-data.csv',
    },
    output: {
      file: process.env.OUTPUT_FILE || 'output/credit-risk-results.csv',
    },
    risk: {
      thresholds: {
        low: parseInt(process.env.RISK_THRESHOLD_LOW) || 700,
        medium: parseInt(process.env.RISK_THRESHOLD_MEDIUM) || 600,
        high: parseInt(process.env.RISK_THRESHOLD_HIGH) || 500,
      },
      weights: {
        creditScore: parseFloat(process.env.WEIGHT_CREDIT_SCORE) || 0.4,
        income: parseFloat(process.env.WEIGHT_INCOME) || 0.2,
        debtRatio: parseFloat(process.env.WEIGHT_DEBT_RATIO) || 0.2,
        paymentHistory: parseFloat(process.env.WEIGHT_PAYMENT_HISTORY) || 0.2,
      },
    },
  },
  server: {
    port: parseInt(process.env.PORT) || 8080,
  },
  cache: {
    maxSize: 500,
    ttlSeconds: 600,
  },
  multipart: {
    maxFileSizeMb: 1024,
  },
};
