require('dotenv').config();
const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const { ruruHTML } = require('ruru/server');
const path = require('path');
const { sequelize } = require('./model/CreditRiskData');
const schema = require('./controller/graphqlSchema');
const resolvers = require('./controller/resolvers');
const { uploadRouter } = require('./controller/CreditRiskController');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (index.html and assets)
app.use(express.static(path.join(__dirname, 'main/resources/static')));

// REST endpoints (upload, download) — kept for frontend compatibility
app.use('/api/credit-risk', uploadRouter);

// GraphQL endpoint (graphql-http, compatible with graphql 16)
app.use('/graphql', createHandler({ schema, rootValue: resolvers }));

// GraphiQL UI at /graphiql
app.get('/graphiql', (req, res) => {
  res.type('html');
  res.end(ruruHTML({ endpoint: '/graphql' }));
});

// DB sync then start
sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synced');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to sync database:', err);
    process.exit(1);
  });
