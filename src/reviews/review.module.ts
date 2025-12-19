import { Module } from "@nestjs/common";
import { PrismaModule } from "src/prisma/prisma.module";
import { ReviewsController } from "./review.controller";
import { ReviewsService } from "./review.service";

@Module({
    imports:[PrismaModule],
    controllers:[ReviewsController],
    providers:[ReviewsService],
    exports:[ReviewsService]
})

export class ReviewsModule{}