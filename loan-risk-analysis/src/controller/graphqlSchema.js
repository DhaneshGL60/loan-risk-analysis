// controller/graphqlSchema.js
// GraphQL type definitions — mirrors CreditRiskData entity + repository query shapes

const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type CreditRiskData {
    id: ID
    customerId: String
    customerName: String
    creditScore: Int
    income: Float
    debtToIncomeRatio: Float
    paymentHistory: Int
    employmentYears: Int
    loanAmount: Float
    loanPurpose: Int
    employmentType: Int
    educationLevel: Int
    maritalStatus: Int
    residenceType: Int
    loanTerm: Int
    collateralType: Int
    guarantorStatus: Int
    existingLoans: Int
    propertyValue: Float
    industry: String
    riskCategory: String
    status: String
    additionalInfo: String
    recommendations: String
    birthDate: String
    age: Int
    monthlyExpenses: Float
    savingsBalance: Float
    creditHistoryYears: Int
    numberOfCreditCards: Int
    creditCardUtilization: Float
    hasBankruptcy: Boolean
    bankruptcyYearsAgo: Int
    hasForeclosure: Boolean
    foreclosureYearsAgo: Int
    yearsAtCurrentAddress: Int
    interestRate: Float
    collateralValue: Float
    guarantorCreditScore: Int
    guarantorIncome: Float
    guarantorRelationship: String
  }

  type RiskCategorySummary {
    riskCategory: String
    count: Int
  }

  type JobResult {
    status: String!
    recordsProcessed: Int
    message: String
  }

  type Query {
    # Mirrors GET /api/credit-risk/results + findAll()
    creditRiskResults: [CreditRiskData]

    # Mirrors findAllOrderByIdDesc()
    creditRiskResultsDesc: [CreditRiskData]

    # Mirrors findByRiskCategory()
    creditRiskByCategory(riskCategory: String!): [CreditRiskData]

    # Mirrors getRiskCategorySummary()
    riskCategorySummary: [RiskCategorySummary]
  }
`);

module.exports = schema;
