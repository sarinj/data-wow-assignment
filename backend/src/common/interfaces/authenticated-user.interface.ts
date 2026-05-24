import { Role } from '../enums/role.enum';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  availableRoles: Role[];
}
