// enums/index.js — replaces all Java enum files:
// AnalysisKey.java, CollateralType.java, CreditRiskColumn.java,
// EducationLevel.java, EmploymentType.java, GuarantorStatus.java,
// LoanPurpose.java, LoanTerm.java, MaritalStatus.java,
// RecommendationType.java, ResidenceType.java, RiskCategory.java

const AnalysisKey = {
  BASE_SCORE: 'baseScore',
  INCOME_RISK_FACTOR: 'incomeRiskFactor',
  DEBT_RISK_FACTOR: 'debtRiskFactor',
  PAYMENT_RISK_FACTOR: 'paymentRiskFactor',
  FINAL_SCORE: 'finalScore',
  RISK_CATEGORY: 'riskCategory',
  DEFAULT_PROBABILITY: 'defaultProbability',
  RECOMMENDATIONS: 'recommendations',
};

const CollateralType = {
  NONE: 'NONE',
  REAL_ESTATE: 'REAL_ESTATE',
  VEHICLE: 'VEHICLE',
  EQUIPMENT: 'EQUIPMENT',
};

const CreditRiskColumn = {
  CUSTOMER_ID: 'customerId',
  CUSTOMER_NAME: 'customerName',
  CREDIT_SCORE: 'creditScore',
  INCOME: 'income',
  DEBT_TO_INCOME_RATIO: 'debtToIncomeRatio',
  PAYMENT_HISTORY: 'paymentHistory',
  EMPLOYMENT_YEARS: 'employmentYears',
  LOAN_AMOUNT: 'loanAmount',
  LOAN_PURPOSE: 'loanPurpose',
  EXISTING_LOANS: 'existingLoans',
  PROPERTY_VALUE: 'propertyValue',
  MARITAL_STATUS: 'maritalStatus',
  EDUCATION_LEVEL: 'educationLevel',
  INDUSTRY: 'industry',
  RISK_CATEGORY: 'riskCategory',
  STATUS: 'status',
  ADDITIONAL_INFO: 'additionalInfo',
  RECOMMENDATIONS: 'recommendations',
  BIRTH_DATE: 'birthDate',
  AGE: 'age',
  EMPLOYMENT_TYPE: 'employmentType',
  MONTHLY_EXPENSES: 'monthlyExpenses',
  SAVINGS_BALANCE: 'savingsBalance',
  CREDIT_HISTORY_YEARS: 'creditHistoryYears',
  NUMBER_OF_CREDIT_CARDS: 'numberOfCreditCards',
  CREDIT_CARD_UTILIZATION: 'creditCardUtilization',
  HAS_BANKRUPTCY: 'hasBankruptcy',
  BANKRUPTCY_YEARS_AGO: 'bankruptcyYearsAgo',
  HAS_FORECLOSURE: 'hasForeclosure',
  FORECLOSURE_YEARS_AGO: 'foreclosureYearsAgo',
  RESIDENCE_TYPE: 'residenceType',
  YEARS_AT_CURRENT_ADDRESS: 'yearsAtCurrentAddress',
  LOAN_TERM: 'loanTerm',
  INTEREST_RATE: 'interestRate',
  COLLATERAL_TYPE: 'collateralType',
  COLLATERAL_VALUE: 'collateralValue',
  GUARANTOR_STATUS: 'guarantorStatus',
  GUARANTOR_CREDIT_SCORE: 'guarantorCreditScore',
  GUARANTOR_INCOME: 'guarantorIncome',
  GUARANTOR_RELATIONSHIP: 'guarantorRelationship',

  getAllColumnNames() {
    return Object.values(this).filter(v => typeof v === 'string');
  },
};

const EducationLevel = {
  HIGH_SCHOOL: 'HIGH_SCHOOL',
  ASSOCIATES: 'ASSOCIATES',
  BACHELORS: 'BACHELORS',
  MASTERS: 'MASTERS',
  MBA: 'MBA',
  PHD: 'PHD',
};

const EmploymentType = {
  FULL_TIME: 'FULL_TIME',
  PART_TIME: 'PART_TIME',
  SELF_EMPLOYED: 'SELF_EMPLOYED',
  CONTRACT: 'CONTRACT',
};

const GuarantorStatus = {
  NONE: 'NONE',
  REQUIRED: 'REQUIRED',
  PROVIDED: 'PROVIDED',
};

const LoanPurpose = {
  MORTGAGE: 'MORTGAGE',
  CAR: 'CAR',
  PERSONAL: 'PERSONAL',
  DEBT_CONSOLIDATION: 'DEBT_CONSOLIDATION',
  INVESTMENT: 'INVESTMENT',
  WEDDING: 'WEDDING',
  BUSINESS: 'BUSINESS',
  BUSINESS_EXPANSION: 'BUSINESS_EXPANSION',
  STARTUP: 'STARTUP',
  INVESTMENT_PROPERTY: 'INVESTMENT_PROPERTY',
  MEDICAL: 'MEDICAL',
  MEDICAL_EQUIPMENT: 'MEDICAL_EQUIPMENT',
  HOME_IMPROVEMENT: 'HOME_IMPROVEMENT',
  HOME_RENOVATION: 'HOME_RENOVATION',
  EDUCATION: 'EDUCATION',
};

const LoanTerm = {
  SHORT_TERM: 'SHORT_TERM',
  MEDIUM_TERM: 'MEDIUM_TERM',
  LONG_TERM: 'LONG_TERM',
};

const MaritalStatus = {
  SINGLE: 'SINGLE',
  MARRIED: 'MARRIED',
  DIVORCED: 'DIVORCED',
  WIDOWED: 'WIDOWED',
  SEPARATED: 'SEPARATED',
  ENGAGED: 'ENGAGED',
};

const RecommendationType = {
  CREDIT_LIMIT: 'creditLimit',
  INTEREST_RATE: 'interestRate',
  TERMS: 'terms',
  INCOME: 'income',
  DEBT: 'debt',
  PAYMENT: 'payment',
};

const ResidenceType = {
  OWN: 'OWN',
  MORTGAGE: 'MORTGAGE',
  RENT: 'RENT',
};

const RiskCategory = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  VERY_HIGH: 'VERY_HIGH',
};

module.exports = {
  AnalysisKey,
  CollateralType,
  CreditRiskColumn,
  EducationLevel,
  EmploymentType,
  GuarantorStatus,
  LoanPurpose,
  LoanTerm,
  MaritalStatus,
  RecommendationType,
  ResidenceType,
  RiskCategory,
};
