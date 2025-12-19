import { ApiProperty } from "@nestjs/swagger";

export class GetUserDto{
    @ApiProperty()
    id:string

    @ApiProperty()
    username:string

    @ApiProperty()
    email:string

    @ApiProperty()
    role:string

    @ApiProperty()
    isActive:boolean

    @ApiProperty()
    creaatedAt: Date
}