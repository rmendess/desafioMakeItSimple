import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, mongo } from 'mongoose';
import { User } from './user.schema.js';

const DUPLICATE_KEY = 11000;

export interface PublicUser {
  id: string;
  email: string;
  createdAt: Date;
}

export interface UserCredentials {
  id: string;
  email: string;
  passwordHash: string;
}

export class EmailAlreadyInUseError extends Error {
  constructor() {
    super('E-mail já cadastrado');
    this.name = 'EmailAlreadyInUseError';
  }
}

@Injectable()
export class UsersRepository {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  async create(email: string, passwordHash: string): Promise<PublicUser> {
    try {
      const user = await this.users.create({ email, passwordHash });
      return { id: user.id, email: user.email, createdAt: user.createdAt };
    } catch (error) {
      if (
        error instanceof mongo.MongoServerError &&
        error.code === DUPLICATE_KEY
      ) {
        throw new EmailAlreadyInUseError();
      }
      throw error;
    }
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user = await this.users.findOne({ email }).select('+passwordHash');
    if (!user) return null;
    return { id: user.id, email: user.email, passwordHash: user.passwordHash };
  }
}
