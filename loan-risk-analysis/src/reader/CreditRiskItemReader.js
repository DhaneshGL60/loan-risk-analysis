// reader/CreditRiskItemReader.js
// Replaces CreditRiskItemReader.java (FlatFileItemReader) + CreditRiskFieldSetMapper.java

const fs = require('fs');
const { parse } = require('csv-parse');
const { CreditRiskColumn, LoanPurpose, EmploymentType, EducationLevel,
  MaritalStatus, ResidenceType, LoanTerm, CollateralType, GuarantorStatus } = require('../enums');

// Enum ordinal maps (mirrors Java @Enumerated(EnumType.ORDINAL) order in each enum)
const LOAN_PURPOSE_ORDINAL = Object.values(LoanPurpose);
const EMPLOYMENT_TYPE_ORDINAL = Object.values(EmploymentType);
const EDUCATION_LEVEL_ORDINAL = Object.values(EducationLevel);
const MARITAL_STATUS_ORDINAL = Object.values(MaritalStatus);
const RESIDENCE_TYPE_ORDINAL = Object.values(ResidenceType);
const LOAN_TERM_ORDINAL = Object.values(LoanTerm);
const COLLATERAL_TYPE_ORDINAL = Object.values(CollateralType);
const GUARANTOR_STATUS_ORDINAL = Object.values(GuarantorStatus);

function toOrdinal(enumArray, rawValue, fallback) {
  if (!rawValue) return enumArray.indexOf(fallback);
  const normalized = rawValue.toUpperCase().replace(/-|\s/g, '_');
  const idx = enumArray.indexOf(normalized);
  return idx >= 0 ? idx : enumArray.indexOf(fallback);
}

function parseLoanPurpose(raw) {
  if (!raw) return LOAN_PURPOSE_ORDINAL.indexOf(LoanPurpose.PERSONAL);
  if (raw === 'Mortgage') return LOAN_PURPOSE_ORDINAL.indexOf(LoanPurpose.MORTGAGE);
  const normalized = raw.toUpperCase().replace(/-|\s/g, '_');
  const idx = LOAN_PURPOSE_ORDINAL.indexOf(normalized);
  return idx >= 0 ? idx : LOAN_PURPOSE_ORDINAL.indexOf(LoanPurpose.PERSONAL);
}

// Mirrors FieldSetMapper.mapFieldSet() — maps one CSV row object → CreditRiskData shape
function mapRow(row) {
  const data = {};

  data.customerId = row[CreditRiskColumn.CUSTOMER_ID] || null;
  data.customerName = row[CreditRiskColumn.CUSTOMER_NAME] || null;
  data.creditScore = parseInt(row[CreditRiskColumn.CREDIT_SCORE]) || null;
  data.income = parseFloat(row[CreditRiskColumn.INCOME]) || null;
  data.debtToIncomeRatio = parseFloat(row[CreditRiskColumn.DEBT_TO_INCOME_RATIO]) || null;
  data.paymentHistory = parseInt(row[CreditRiskColumn.PAYMENT_HISTORY]) || null;
  data.employmentYears = parseInt(row[CreditRiskColumn.EMPLOYMENT_YEARS]) || null;
  data.loanAmount = parseFloat(row[CreditRiskColumn.LOAN_AMOUNT]) || null;
  data.loanPurpose = parseLoanPurpose(row[CreditRiskColumn.LOAN_PURPOSE]);
  data.employmentType = toOrdinal(EMPLOYMENT_TYPE_ORDINAL, row[CreditRiskColumn.EMPLOYMENT_TYPE], EmploymentType.FULL_TIME);
  data.educationLevel = toOrdinal(EDUCATION_LEVEL_ORDINAL, row[CreditRiskColumn.EDUCATION_LEVEL], EducationLevel.BACHELORS);
  data.maritalStatus = toOrdinal(MARITAL_STATUS_ORDINAL, row[CreditRiskColumn.MARITAL_STATUS], MaritalStatus.SINGLE);
  data.residenceType = toOrdinal(RESIDENCE_TYPE_ORDINAL, row[CreditRiskColumn.RESIDENCE_TYPE], ResidenceType.OWN);
  data.loanTerm = toOrdinal(LOAN_TERM_ORDINAL, row[CreditRiskColumn.LOAN_TERM], LoanTerm.MEDIUM_TERM);
  data.collateralType = toOrdinal(COLLATERAL_TYPE_ORDINAL, row[CreditRiskColumn.COLLATERAL_TYPE], CollateralType.NONE);
  data.guarantorStatus = toOrdinal(GUARANTOR_STATUS_ORDINAL, row[CreditRiskColumn.GUARANTOR_STATUS], GuarantorStatus.NONE);

  data.existingLoans = parseInt(row[CreditRiskColumn.EXISTING_LOANS]) || 0;
  data.propertyValue = parseFloat(row[CreditRiskColumn.PROPERTY_VALUE]) || 0;
  data.industry = row[CreditRiskColumn.INDUSTRY] || null;
  data.riskCategory = row[CreditRiskColumn.RISK_CATEGORY] || null;
  data.status = row[CreditRiskColumn.STATUS] || null;
  data.additionalInfo = row[CreditRiskColumn.ADDITIONAL_INFO] || null;
  data.recommendations = row[CreditRiskColumn.RECOMMENDATIONS] || null;

  const birthDateStr = row[CreditRiskColumn.BIRTH_DATE];
  data.birthDate = birthDateStr && birthDateStr.trim() ? birthDateStr.trim() : null;
  data.age = parseInt(row[CreditRiskColumn.AGE]) || null;

  data.monthlyExpenses = parseFloat(row[CreditRiskColumn.MONTHLY_EXPENSES]) || null;
  data.savingsBalance = parseFloat(row[CreditRiskColumn.SAVINGS_BALANCE]) || null;
  data.creditHistoryYears = parseInt(row[CreditRiskColumn.CREDIT_HISTORY_YEARS]) || null;
  data.numberOfCreditCards = parseInt(row[CreditRiskColumn.NUMBER_OF_CREDIT_CARDS]) || null;
  data.creditCardUtilization = parseFloat(row[CreditRiskColumn.CREDIT_CARD_UTILIZATION]) || null;

  const hasBankruptcyRaw = row[CreditRiskColumn.HAS_BANKRUPTCY];
  data.hasBankruptcy = hasBankruptcyRaw === 'true' || hasBankruptcyRaw === 'True' || hasBankruptcyRaw === '1';
  data.bankruptcyYearsAgo = parseInt(row[CreditRiskColumn.BANKRUPTCY_YEARS_AGO]) || 0;

  const hasForeclosureRaw = row[CreditRiskColumn.HAS_FORECLOSURE];
  data.hasForeclosure = hasForeclosureRaw === 'true' || hasForeclosureRaw === 'True' || hasForeclosureRaw === '1';
  data.foreclosureYearsAgo = parseInt(row[CreditRiskColumn.FORECLOSURE_YEARS_AGO]) || 0;

  data.yearsAtCurrentAddress = parseInt(row[CreditRiskColumn.YEARS_AT_CURRENT_ADDRESS]) || null;
  data.interestRate = parseFloat(row[CreditRiskColumn.INTEREST_RATE]) || null;
  data.collateralValue = parseFloat(row[CreditRiskColumn.COLLATERAL_VALUE]) || 0;

  const gcs = row[CreditRiskColumn.GUARANTOR_CREDIT_SCORE];
  data.guarantorCreditScore = gcs && gcs.trim() ? parseInt(gcs) : null;

  const gi = row[CreditRiskColumn.GUARANTOR_INCOME];
  data.guarantorIncome = gi && gi.trim() ? parseFloat(gi) : null;

  data.guarantorRelationship = row[CreditRiskColumn.GUARANTOR_RELATIONSHIP] || null;

  return data;
}

/**
 * Read a CSV file and return an array of mapped row objects.
 * Mirrors FlatFileItemReader — skips header row, uses CreditRiskFieldSetMapper logic.
 */
function readCsv(filePath) {
  return new Promise((resolve, reject) => {
    const records = [];
    const stream = fs.createReadStream(filePath);

    stream
      .pipe(parse({
        columns: true,       // use first row as header (equivalent to setLinesToSkip(1))
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true, // equivalent to tokenizer.setStrict(false)
      }))
      .on('data', (row) => {
        try {
          records.push(mapRow(row));
        } catch (err) {
          console.error('Error mapping row:', err.message, row);
        }
      })
      .on('end', () => resolve(records))
      .on('error', (err) => reject(err));
  });
}

module.exports = { readCsv };
