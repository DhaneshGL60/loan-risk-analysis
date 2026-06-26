// processor/CreditRiskProcessor.js
// Replaces CreditRiskProcessor.java (implements ItemProcessor<CreditRiskData, CreditRiskData>)

const {
  CollateralType, GuarantorStatus, LoanPurpose, EducationLevel,
  EmploymentType, MaritalStatus, ResidenceType, LoanTerm,
} = require('../enums');

// Ordinal arrays (same order as Java enums) for reverse lookup
const LOAN_PURPOSE_ORDINAL = Object.values(LoanPurpose);
const COLLATERAL_TYPE_ORDINAL = Object.values(CollateralType);
const GUARANTOR_STATUS_ORDINAL = Object.values(GuarantorStatus);
const EDUCATION_LEVEL_ORDINAL = Object.values(EducationLevel);
const EMPLOYMENT_TYPE_ORDINAL = Object.values(EmploymentType);
const MARITAL_STATUS_ORDINAL = Object.values(MaritalStatus);
const RESIDENCE_TYPE_ORDINAL = Object.values(ResidenceType);
const LOAN_TERM_ORDINAL = Object.values(LoanTerm);

function fromOrdinal(enumArray, ordinal) {
  return enumArray[ordinal] || null;
}

/**
 * Process a single CreditRiskData record.
 * Mirrors CreditRiskProcessor.process() exactly.
 */
function process(item) {
  // Compute age from birthDate
  if (item.birthDate) {
    const birth = new Date(item.birthDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    item.age = age;
  }

  const recommendations = [];

  // Credit score recommendations
  if (item.creditScore < 580) {
    recommendations.push('Improve credit score before applying for new loans');
    recommendations.push('Consider credit counseling services');
  } else if (item.creditScore < 670) {
    recommendations.push('Work on improving credit score to get better interest rates');
  }

  // Debt ratio
  if (item.debtToIncomeRatio > 0.43) {
    recommendations.push('Reduce existing debt before taking on new loans');
    recommendations.push('Consider debt consolidation options');
  }

  // Employment years
  if (item.employmentYears < 2) {
    recommendations.push('Wait until employment history is more established');
  }

  // Loan purpose (stored as ordinal int)
  const loanPurpose = fromOrdinal(LOAN_PURPOSE_ORDINAL, item.loanPurpose);
  switch (loanPurpose) {
    case LoanPurpose.MORTGAGE:
      if (item.propertyValue < item.loanAmount) {
        recommendations.push('Consider a smaller loan amount or higher down payment');
      }
      break;
    case LoanPurpose.CAR:
      if (item.loanAmount > 50000) {
        recommendations.push('Consider a more affordable vehicle');
      }
      break;
    case LoanPurpose.BUSINESS_EXPANSION:
      if (item.income < 100000) {
        recommendations.push('Ensure sufficient cash flow for business expansion');
      }
      break;
    case LoanPurpose.STARTUP:
      recommendations.push('Prepare detailed business plan and financial projections');
      break;
    default:
      break;
  }

  // Collateral
  const collateralType = fromOrdinal(COLLATERAL_TYPE_ORDINAL, item.collateralType);
  if (collateralType !== CollateralType.NONE) {
    if (item.collateralValue < item.loanAmount * 0.8) {
      recommendations.push('Consider additional collateral or reduce loan amount');
    }
  }

  // Guarantor
  const guarantorStatus = fromOrdinal(GUARANTOR_STATUS_ORDINAL, item.guarantorStatus);
  if (guarantorStatus === GuarantorStatus.REQUIRED) {
    recommendations.push('Ensure guarantor meets all credit and income requirements');
  }

  // Payment history
  if (item.paymentHistory < 90) {
    recommendations.push('Improve payment history before applying for new loans');
  }

  // Credit card utilization
  if (item.creditCardUtilization > 0.3) {
    recommendations.push('Reduce credit card balances to improve credit score');
  }

  // Bankruptcy
  if (item.hasBankruptcy) {
    if (item.bankruptcyYearsAgo < 7) {
      recommendations.push('Wait until bankruptcy is older than 7 years');
    } else {
      recommendations.push('Consider secured credit options to rebuild credit');
    }
  }

  // Foreclosure
  if (item.hasForeclosure) {
    if (item.foreclosureYearsAgo < 3) {
      recommendations.push('Wait until foreclosure is older than 3 years');
    }
  }

  // Education level
  const educationLevel = fromOrdinal(EDUCATION_LEVEL_ORDINAL, item.educationLevel);
  switch (educationLevel) {
    case EducationLevel.HIGH_SCHOOL:
      if (item.income < 50000) {
        recommendations.push('Consider additional education or training to increase income potential');
      }
      break;
    case EducationLevel.BACHELORS:
      if (item.income < 75000) {
        recommendations.push('Consider career advancement opportunities');
      }
      break;
    case EducationLevel.MASTERS:
    case EducationLevel.MBA:
    case EducationLevel.PHD:
      if (item.income < 100000) {
        recommendations.push('Explore higher-paying positions in your field');
      }
      break;
    default:
      break;
  }

  // Employment type
  const employmentType = fromOrdinal(EMPLOYMENT_TYPE_ORDINAL, item.employmentType);
  switch (employmentType) {
    case EmploymentType.FULL_TIME:
      if (item.income < 50000) {
        recommendations.push('Consider career advancement or additional income sources');
      }
      break;
    case EmploymentType.PART_TIME:
      recommendations.push('Consider transitioning to full-time employment for better loan terms');
      break;
    case EmploymentType.SELF_EMPLOYED:
      recommendations.push('Maintain detailed financial records and consider business incorporation');
      break;
    case EmploymentType.CONTRACT:
      recommendations.push('Ensure stable contract renewals and maintain emergency fund');
      break;
    default:
      break;
  }

  // Marital status
  const maritalStatus = fromOrdinal(MARITAL_STATUS_ORDINAL, item.maritalStatus);
  switch (maritalStatus) {
    case MaritalStatus.MARRIED:
      if (item.income < 75000) {
        recommendations.push('Consider joint application with spouse if they have good credit');
      }
      break;
    case MaritalStatus.SINGLE:
      if (item.income < 50000) {
        recommendations.push('Consider co-signer or additional income sources');
      }
      break;
    default:
      break;
  }

  // Residence type
  const residenceType = fromOrdinal(RESIDENCE_TYPE_ORDINAL, item.residenceType);
  switch (residenceType) {
    case ResidenceType.RENT:
      if (item.yearsAtCurrentAddress < 2) {
        recommendations.push('Establish longer residence history before applying');
      }
      break;
    case ResidenceType.MORTGAGE:
      if (item.propertyValue < item.loanAmount) {
        recommendations.push('Consider home equity loan instead of new mortgage');
      }
      break;
    default:
      break;
  }

  // Loan term
  const loanTerm = fromOrdinal(LOAN_TERM_ORDINAL, item.loanTerm);
  switch (loanTerm) {
    case LoanTerm.SHORT_TERM:
      if (item.monthlyExpenses > item.income * 0.4) {
        recommendations.push('Ensure sufficient monthly income for short-term payments');
      }
      break;
    case LoanTerm.LONG_TERM:
      if (item.interestRate > 5.0) {
        recommendations.push('Consider refinancing when interest rates improve');
      }
      break;
    default:
      break;
  }

  item.recommendations = recommendations.join('; ');

  return item;
}

module.exports = { process };
