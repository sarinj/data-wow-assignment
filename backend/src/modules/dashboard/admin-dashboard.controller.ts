import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { Role } from '../../common/enums/role.enum';
import { DashboardStatsResponseDto } from './dashboard-stats-response.dto';
import { DashboardService } from './dashboard.service';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
@Roles(Role.ADMIN)
export class AdminDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiEndpointDocs({
    summary: 'Get admin dashboard stats',
    bearerAuth: true,
    response: {
      type: DashboardStatsResponseDto,
      description: 'Dashboard aggregate stats.',
    },
    errors: [401, 403, 500],
  })
  async getStats(): Promise<ApiResponseDto<DashboardStatsResponseDto>> {
    return ApiResponseDto.success(await this.dashboardService.getStats());
  }
}
