import { Request } from 'express';
import { IUsuarioPayload } from './IUsuarioPayload';

export interface IUserRequest extends Request {
  usuario: IUsuarioPayload;
}
