const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const authRoutes = require('./src/routes/authRoutes');
const itemRoutes = require('./src/routes/itemRoutes');
const { initDatabase } = require('./src/database/db');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandler');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use(express.static(path.join(__dirname, '../frontend')));

const swaggerDocument = YAML.load(path.join(__dirname, 'src/swagger/openapi.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', app: 'Campus Lost and Found System', auth: 'JWT enabled' });
});

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Campus Lost and Found System running on http://localhost:${PORT}`);
      console.log(`Swagger documentation available on http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((error) => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
