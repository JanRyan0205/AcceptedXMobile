import { User } from '../../domain/entities/User';
import { UserDto, LoginResponseDto } from '../dto/AuthDto';
import { AuthResponse } from '../../domain/repositories/IAuthRepository';

export class UserMapper {
  toDomain(dto: UserDto, role?: string): User {
    return {
      id: dto._id,
      email: dto.email,
      firstName: dto.first_name,
      lastName: dto.last_name,
      phoneNumber: dto.phone_number,
      phone: dto.phone,
      graduationYear: dto.graduation_year,
      grade: dto.grade,
      schoolsAppliedTo: dto.schools_applied_to,
      targetSchools: dto.target_schools,
      name: dto.name,
      isAPaidMember: dto.isAPaidMember,
      hasAddedCollege: dto.hasAddedCollege,
      requestConsult: dto.request_consult,
      isConsulted: dto.isConsulted,
      role: role || dto.roleDetails?.role_name || 'user',
      formTracker: dto.form_tracker,
    };
  }

  toAuthResponse(dto: LoginResponseDto): AuthResponse {
    if (dto.response === 'success' && dto.data) {
      return {
        success: true,
        user: this.toDomain(dto.data, dto.role),
        token: dto.token,
        refreshToken: dto.refreshToken,
      };
    }

    return {
      success: false,
      message: dto.message || 'Authentication failed',
    };
  }
}
