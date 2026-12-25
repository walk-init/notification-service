import { Controller, Logger } from '@nestjs/common'
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices'
import { Counter, Histogram } from '@prometheus-io/client'
import type {
	EmailChangedEvent,
	OtpRequestedEvent,
	PhoneChangedEvent
} from '@walkcat/contracts'
import { InjectMetric } from '@willsoto/nestjs-prometheus'
import { RmqService } from 'src/infrastructure/rmq/rmq.service'

import { NotificationsService } from './notifications.service'

@Controller()
export class NotificationsController {
	private readonly SERVICE_NAME: string
	private readonly logger = new Logger(NotificationsController.name)
	public constructor(
		private readonly notificationsService: NotificationsService,
		private readonly rmqService: RmqService,

		@InjectMetric('rmq_event_processing_duration_seconds')
		private readonly processingDuration: Histogram<string>,
		@InjectMetric('rmq_events_processed_total')
		private readonly processedTotal: Counter<string>
	) {
		this.SERVICE_NAME = 'notification-service'
	}

	@EventPattern('auth.otp.requested')
	public async otpRequested(
		@Payload() data: OtpRequestedEvent,
		@Ctx() context: RmqContext
	) {
		const event = 'auth.otp.requested'
		const endTimer = this.processingDuration.startTimer({
			service: this.SERVICE_NAME,
			event
		})
		try {
			await this.notificationsService.sendOtpCode(data)
			this.logger.debug(' OTP requested: ', data)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'success'
			})
			this.rmqService.ack(context, event)
		} catch (error) {
			this.logger.error('Error processing OTP requested  : ', error)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'error'
			})
			this.rmqService.nack(context, event)
			throw error
		} finally {
			endTimer()
		}
	}
	@EventPattern('account.phone.changed')
	public async phoneChanged(
		@Payload() data: PhoneChangedEvent,
		@Ctx() context: RmqContext
	) {
		const event = 'account.phone.changed'
		const endTimer = this.processingDuration.startTimer({
			service: this.SERVICE_NAME,
			event
		})
		try {
			await this.notificationsService.sendPhoneChange(data)
			this.logger.debug(' Phone changed: ', data)
			this.rmqService.ack(context, event)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'success'
			})
		} catch (error) {
			this.logger.error('Error processing phone changed: ', error)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'error'
			})
			this.rmqService.nack(context, event)
			throw error
		} finally {
			endTimer()
		}
	}
	@EventPattern('account.email.changed')
	public async emailChanged(
		@Payload() data: EmailChangedEvent,
		@Ctx() context: RmqContext
	) {
		const event = 'account.email.changed'
		const endTimer = this.processingDuration.startTimer({
			service: this.SERVICE_NAME,
			event
		})
		try {
			await this.notificationsService.sendEmailChange(data)
			this.logger.debug(' Email changed: ', data)
			this.rmqService.ack(context, event)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'success'
			})
		} catch (error) {
			this.logger.error('Error processing email changed: ', error)
			this.processedTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'error'
			})
			this.rmqService.nack(context, event)
			throw error
		} finally {
			endTimer()
		}
	}
}
