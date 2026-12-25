import { Controller, Get, Res } from '@nestjs/common'
import { PrometheusController } from '@willsoto/nestjs-prometheus'
import type { Response } from 'express'

@Controller()
export class MetricsController extends PrometheusController {
	@Get()
	public async index(@Res({ passthrough: true }) response: Response) {
		return super.index(response)
	}
}
