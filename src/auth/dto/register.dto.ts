import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';

export class RegisterDto {

  @ApiProperty({example: 'John Doe'})  
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({example: 'john@example.com'}) 
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({example: 'password', minLength: 8}) 
  @IsString()
  @MinLength(8)
  password!: string;
}