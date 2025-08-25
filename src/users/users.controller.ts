import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Logger,
  NotFoundException,
  Param,
  Post,
  Put,
  UnprocessableEntityException,
} from '@nestjs/common';

export interface User {
  id: string;
  name: string;
  email: string;
}

@Controller('users')
export class UsersController {

  private readonly logger = new Logger(UsersController.name);
  private users: User[] = [
    {
      id: '1',
      name: 'Stiven',
      email: 'stiven@gmail.com',
    },
    {
      id: '2',
      name: 'jose',
      email: 'jose@gmail.com',
    },
    {
      id: '3',
      name: 'pepito',
      email: 'pepito@gmail.com',
    },
  ];

  private validEmail(mail: string): boolean {
    const emailRegex = /^[-\w.%+]{1,64}@(?:[A-Z0-9-]{1,63}\.){1,125}[A-Z]{2,63}$/i;
    if (!emailRegex.test(mail)) throw new UnprocessableEntityException('Email not valid');
    return true;
  }

  private existUser(id: string): boolean {
    const user = this.users.find((userCurrent) => userCurrent.id === id);
    if (!user) throw new NotFoundException(`User not found with ${id}`);
    return true;
  }

  @Get()
  getUsers() {
    return this.users;
  }

  @Get(':id')
  getUserById(@Param('id') id: string) {
    const user = this.users.find((userCurrent) => userCurrent.id === id);

    // Validar si existe el usuario por id
    this.existUser(id);

    return user;
  }

  @Post()
  createUser(@Body() body: User) {

    const { name, email } = body;
    if (!name) throw new BadRequestException('Name is required');
    if (!email) throw new BadRequestException('Email is required');

    const emailExist = this.users.find((user) => user.email === email);
    if (emailExist) throw new BadRequestException('Email already exist');

    // Valid email
    this.validEmail(email)
    
    const newUser = {
      id: `${new Date().getTime()}`,
      name,
      email,
    };
    
    this.users.push(newUser);
    
    return {
      message: 'User created',
      user: newUser,
    };
  }

  @Put(':id')
  updateUser(@Param('id') id: string, @Body() payloadData: User) {

    const userIndex = this.users.findIndex((user) => user.id === id);
    
    this.logger.debug(`Buscando usuario con id: ${id}`);
    this.logger.log(`userIndex encontrado: ${userIndex}`); 

    if (userIndex === -1) throw new NotFoundException(`User not found ${id}`);

    // Validar si el email existe
    payloadData.email ? this.validEmail(payloadData.email) : null;

    const currentUser = this.users[userIndex];

    const savedUser = {
      ...currentUser,
      ...payloadData,
    };

    // Save user updated
    this.users[userIndex] = savedUser;

    return {
      success: true,
      menssage: 'Updated user',
      user: savedUser,
    };
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1)
      throw new NotFoundException(`User not found with ${id}`);

    const deletedUser = this.users.splice(userIndex, 1);

    return {
      message: 'User deleted',
      user: deletedUser,
    };
  }
}
