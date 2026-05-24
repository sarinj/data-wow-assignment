import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AdminConcertsController } from './admin-concerts.controller';
import { ConcertsController } from './concerts.controller';
import { ConcertsRepository } from './concerts.repository';
import { ConcertsService } from './concerts.service';
import { Concert } from './entities/concert.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Concert])],
  controllers: [ConcertsController, AdminConcertsController],
  providers: [ConcertsRepository, ConcertsService],
  exports: [ConcertsService],
})
export class ConcertsModule {}
