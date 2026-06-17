const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { PrometheusExporter } = require('@opentelemetry/exporter-prometheus');
const { resourceFromAttributes } = require('@opentelemetry/resources');

const {
  ConsoleSpanExporter,
  SimpleSpanProcessor
} = require('@opentelemetry/sdk-trace-base');

const prometheusExporter = new PrometheusExporter({
  port: 9464,
});

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    'service.name': 'order-service',
    'service.version': '1.0.0',
    'deployment.environment': 'dev',
  }),

  spanProcessor: new SimpleSpanProcessor(
    new ConsoleSpanExporter()
  ),

  metricReader: prometheusExporter,

  instrumentations: [
    getNodeAutoInstrumentations(),
  ],
});

sdk.start();

console.log('OpenTelemetry initialized');
console.log('Metrics available at http://localhost:9464/metrics');