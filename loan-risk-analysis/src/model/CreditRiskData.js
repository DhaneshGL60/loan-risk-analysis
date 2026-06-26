// model/CreditRiskData.js — replaces CreditRiskData.java (@Entity / JPA)
// Uses Sequelize ORM with PostgreSQL (same role as spring-boot-starter-data-jpa)

const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/appConfig');

// Parse the DB_URL if provided, otherwise use individual fields
let sequelize;
if (process.env.DB_URL) {
  sequelize = new Sequelize(process.env.DB_URL, {
    dialect: 'postgres',
    logging: process.env.NODE_ENV !== 'production' ? console.log : false,
    pool: {
      max: 10,
      min: 5,
      idle: 300000,
      acquire: 20000,
    },
  });
} else {
  sequelize = new Sequelize(
    config.db.url.replace('postgres://', '').split('/').pop() || 'creditrisk',
    config.db.username,
    config.db.password,
    {
      host: 'localhost',
      dialect: 'postgres',
      logging: false,
      pool: { max: 10, min: 5, idle: 300000, acquire: 20000 },
    }
  );
}

const CreditRiskData = sequelize.define('credit_risk_data', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  customerId:          { type: DataTypes.STRING,  field: 'customer_id' },
  customerName:        { type: DataTypes.STRING,  field: 'customer_name' },
  creditScore:         { type: DataTypes.INTEGER, field: 'credit_score' },
  income:              { type: DataTypes.DOUBLE,  field: 'income' },
  debtToIncomeRatio:   { type: DataTypes.DOUBLE,  field: 'debt_to_income_ratio' },
  paymentHistory:      { type: DataTypes.INTEGER, field: 'payment_history' },
  employmentYears:     { type: DataTypes.INTEGER, field: 'employment_years' },
  loanAmount:          { type: DataTypes.DOUBLE,  field: 'loan_amount' },
  loanPurpose:         { type: DataTypes.INTEGER, field: 'loan_purpose' },
  employmentType:      { type: DataTypes.INTEGER, field: 'employment_type' },
  educationLevel:      { type: DataTypes.INTEGER, field: 'education_level' },
  maritalStatus:       { type: DataTypes.INTEGER, field: 'marital_status' },
  residenceType:       { type: DataTypes.INTEGER, field: 'residence_type' },
  loanTerm:            { type: DataTypes.INTEGER, field: 'loan_term' },
  collateralType:      { type: DataTypes.INTEGER, field: 'collateral_type' },
  guarantorStatus:     { type: DataTypes.INTEGER, field: 'guarantor_status' },
  existingLoans:       { type: DataTypes.INTEGER, field: 'existing_loans' },
  propertyValue:       { type: DataTypes.DOUBLE,  field: 'property_value' },
  industry:            { type: DataTypes.STRING },
  riskCategory:        { type: DataTypes.STRING,  field: 'risk_category' },
  status:              { type: DataTypes.STRING },
  additionalInfo:      { type: DataTypes.STRING,  field: 'additional_info' },
  recommendations:     { type: DataTypes.STRING(1000) },
  birthDate:           { type: DataTypes.DATEONLY, field: 'birth_date' },
  age:                 { type: DataTypes.INTEGER },
  monthlyExpenses:     { type: DataTypes.DOUBLE,  field: 'monthly_expenses' },
  savingsBalance:      { type: DataTypes.DOUBLE,  field: 'savings_balance' },
  creditHistoryYears:  { type: DataTypes.INTEGER, field: 'credit_history_years' },
  numberOfCreditCards: { type: DataTypes.INTEGER, field: 'number_of_credit_cards' },
  creditCardUtilization:{ type: DataTypes.DOUBLE, field: 'credit_card_utilization' },
  hasBankruptcy:       { type: DataTypes.BOOLEAN, field: 'has_bankruptcy' },
  bankruptcyYearsAgo:  { type: DataTypes.INTEGER, field: 'bankruptcy_years_ago' },
  hasForeclosure:      { type: DataTypes.BOOLEAN, field: 'has_foreclosure' },
  foreclosureYearsAgo: { type: DataTypes.INTEGER, field: 'foreclosure_years_ago' },
  yearsAtCurrentAddress:{ type: DataTypes.INTEGER,field: 'years_at_current_address' },
  interestRate:        { type: DataTypes.DOUBLE,  field: 'interest_rate' },
  collateralValue:     { type: DataTypes.DOUBLE,  field: 'collateral_value' },
  guarantorCreditScore:{ type: DataTypes.INTEGER, field: 'guarantor_credit_score' },
  guarantorIncome:     { type: DataTypes.DOUBLE,  field: 'guarantor_income' },
  guarantorRelationship:{ type: DataTypes.STRING, field: 'guarantor_relationship' },
}, {
  tableName: 'credit_risk_data',
  timestamps: false,
});

module.exports = { CreditRiskData, sequelize };
