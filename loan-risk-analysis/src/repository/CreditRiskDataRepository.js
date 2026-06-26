// repository/CreditRiskDataRepository.js
// Replaces CreditRiskDataRepository.java (Spring Data JPA → Sequelize)

const { CreditRiskData } = require('../model/CreditRiskData');
const { Sequelize } = require('sequelize');

const CreditRiskDataRepository = {
  async findAll() {
    return CreditRiskData.findAll({ order: [['id', 'ASC']] });
  },

  // Equivalent to @Query("SELECT c FROM CreditRiskData c ORDER BY c.id DESC")
  async findAllOrderByIdDesc() {
    return CreditRiskData.findAll({ order: [['id', 'DESC']] });
  },

  // Equivalent to @Query("... WHERE c.riskCategory = :riskCategory")
  async findByRiskCategory(riskCategory) {
    return CreditRiskData.findAll({ where: { riskCategory } });
  },

  // Equivalent to @Query("SELECT c.riskCategory, COUNT(*) ... GROUP BY c.riskCategory")
  async getRiskCategorySummary() {
    return CreditRiskData.findAll({
      attributes: [
        'riskCategory',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
      ],
      group: ['riskCategory'],
      raw: true,
    });
  },

  async save(data) {
    return CreditRiskData.create(data);
  },

  async bulkSave(dataArray) {
    return CreditRiskData.bulkCreate(dataArray);
  },
};

module.exports = CreditRiskDataRepository;
