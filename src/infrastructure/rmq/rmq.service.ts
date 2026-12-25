import { Injectable, Logger } from '@nestjs/common'
import { RmqContext } from '@nestjs/microservices'
import { Counter } from '@prometheus-io/client'
import { InjectMetric } from '@willsoto/nestjs-prometheus'

@Injectable()
export class RmqService {
	private readonly SERVICE_NAME: string
	private readonly logger = new Logger(RmqService.name)
	constructor(
		@InjectMetric('rabbitmq_events_ack_total')
		private readonly ackTotal: Counter<string>,
		@InjectMetric('rabbitmq_events_nack_total')
		private readonly nackTotal: Counter<string>
	) {
		this.SERVICE_NAME = 'notification-service'
	}
	public ack(context: RmqContext, event: string): void {
		const channel = context.getChannelRef()
		const message = context.getMessage()
		const tag = message?.fields?.deliveryTag

		if (!tag) return

		channel.ack(message)
		this.ackTotal.inc({
			service: this.SERVICE_NAME,
			event
		})
		this.logger.debug(`ACK (pattern: ${context.getPattern()}, tag: ${tag})`)
	}

	public nack(
		context: RmqContext,
		event: string,
		requeue: boolean = false
	): void {
		const channel = context.getChannelRef()
		const message = context.getMessage()
		const tag = message?.fields?.deliveryTag

		if (!tag) return

		channel.nack(message, false, requeue)

		this.nackTotal.inc({
			service: this.SERVICE_NAME,
			event
		})

		if (requeue) {
			this.logger.warn(
				`NACK (pattern: ${context.getPattern()}, tag: ${tag})`
			)
		} else {
			this.logger.log(
				this.logger.error(
					`Failed to process message (pattern: ${context.getPattern()}, tag: ${tag})`
				)
			)
		}
	}
}
