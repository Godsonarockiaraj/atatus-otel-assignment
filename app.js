require('./otel');

const express = require('express');
const { trace } = require('@opentelemetry/api');

const app = express();
const PORT = 3000;

// Health Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Telemetry Health Endpoint
app.get('/telemetry-health', (req, res) => {
  res.json({
    status: 'healthy',
    opentelemetry: 'initialized',
    service: {
      name: 'order-service',
      version: '1.0.0',
      environment: 'dev'
    },
    exporters: [
      'PrometheusExporter'
    ]
  });
});

// Orders Endpoint
app.get('/orders', (req, res, next) => {

  const span = trace.getActiveSpan();
  const spanContext = span?.spanContext();

  console.log({
    event: 'orders_request',
    trace_id: spanContext?.traceId,
    span_id: spanContext?.spanId
  });

  if (req.query.fail === 'true') {
    return next(new Error('Order service failure'));
  }

  res.json([
    {
      id: 1,
      item: 'Laptop'
    },
    {
      id: 2,
      item: 'Phone'
    }
  ]);
});

// Error Middleware
app.use((err, req, res, next) => {

  const span = trace.getActiveSpan();
  const spanContext = span?.spanContext();

  console.error({
    level: 'error',
    message: err.message,
    trace_id: spanContext?.traceId,
    span_id: spanContext?.spanId
  });

  res.status(500).json({
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});