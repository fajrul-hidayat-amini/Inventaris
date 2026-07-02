import 'package:final_project/core/constants/api_constants.dart';
import 'package:final_project/models/entities/user.dart';
import 'package:final_project/models/request/login_request.dart';
import 'package:final_project/models/request/register_request.dart';
import 'package:final_project/models/response/auth_response.dart';
import 'package:final_project/services/http/dio_client.dart';

class AuthRepository {
  final DioClient _dioClient;

  AuthRepository({DioClient? dioClient}) : _dioClient = dioClient ?? DioClient();

  /// Purpose: Authenticate user credentials against the backend.
  /// Endpoint: POST /auth/login
  /// Request Model: [LoginRequest]
  /// Response Model: [AuthResponse]
  /// Exceptions: May propagate [ValidationException], [UnauthorizedException], [ServerException], etc.
  Future<AuthResponse> login(LoginRequest request) async {
    final response = await _dioClient.dio.post(
      ApiConstants.login,
      data: request.toJson(),
    );
    return AuthResponse.fromJson(response.data as Map<String, dynamic>);
  }

  /// Purpose: Register a new user on the backend.
  /// Endpoint: POST /auth/register
  /// Request Model: [RegisterRequest]
  /// Response Model: [AuthResponse]
  Future<AuthResponse> register(RegisterRequest request) async {
    final response = await _dioClient.dio.post(
      ApiConstants.register,
      data: request.toJson(),
    );
    return AuthResponse.fromJson(response.data as Map<String, dynamic>);
  }

  /// Purpose: Invalidate the current session statelessly on the backend.
  /// Endpoint: POST /auth/logout
  /// Request Model: None
  /// Response Model: None (void)
  /// Exceptions: May propagate [UnauthorizedException], [NetworkException], etc.
  Future<void> logout() async {
    await _dioClient.dio.post(ApiConstants.logout);
  }

  /// Purpose: Retrieve the current authenticated user's profile.
  /// Endpoint: GET /auth/me
  /// Request Model: None
  /// Response Model: [User]
  /// Exceptions: May propagate [UnauthorizedException], [NetworkException], etc.
  Future<User> getCurrentUser() async {
    final response = await _dioClient.dio.get(ApiConstants.me);
    final authResponse = AuthResponse.fromJson(response.data as Map<String, dynamic>);
    return authResponse.data.user;
  }
}
