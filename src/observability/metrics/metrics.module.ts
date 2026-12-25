import { Global, Module } from '@nestjs/common'
import {
	makeCounterProvider,
	makeHistogramProvider,
	PrometheusModule
} from '@willsoto/nestjs-prometheus'

import { MetricsController } from './metrics.controller'

@Global()
@Module({
	imports: [
		PrometheusModule.register({
			path: '/metrics',
			controller: MetricsController,
			defaultMetrics: {
				enabled: true
			}
		})
	],
	providers: [
		makeHistogramProvider({
			name: 'rabbitmq_events_processing_duration_seconds',
			help: 'RabbitMQ events processing duration',
			labelNames: ['service', 'event'],
			buckets: [0.05, 0.1, 0.2, 0.3, 0.5, 1, 1.5, 2, 3, 4, 5]
		}),
		makeCounterProvider({
			name: 'rabbitmq_events_processed_total',
			help: 'Total RabbitMQ events processed',
			labelNames: ['service', 'event', 'status']
		}),
		makeCounterProvider({
			name: 'rabbitmq_events_ack_total',
			help: 'Total RabbitMQ events ack',
			labelNames: ['service', 'event', 'status']
		}),
		makeCounterProvider({
			name: 'rabbitmq_events_nack_total',
			help: 'Total RabbitMQ events nack',
			labelNames: ['service', 'event']
		})
	],
	exports: [
		`PROM_METRIC_RABBITMQ_EVENTS_PROCESSING_DURATION_SECONDS`,
		`PROM_METRIC_RABBITMQ_EVENTS_PROCESSED_TOTAL`,
		`PROM_METRIC_RABBITMQ_EVENTS_ACK_TOTAL`,
		`PROM_METRIC_RABBITMQ_EVENTS_NACK_TOTAL`
	]
})
export class MetricsModule {}
