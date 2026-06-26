// controller/resolvers.js
// Re-exports resolvers from CreditRiskController for clean import in server.js
const { resolvers } = require('./CreditRiskController');
module.exports = resolvers;
