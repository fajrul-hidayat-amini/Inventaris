import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';
import 'package:final_project/models/entities/user.dart';
import 'package:final_project/models/request/login_request.dart';
import 'package:final_project/models/request/register_request.dart';
import 'package:final_project/repositories/auth_repository.dart';
import 'package:final_project/services/storage/storage_service.dart';
import 'package:dio/dio.dart';

// --- Auth State Definitions ---
sealed class AuthState {}

class AuthInitial extends AuthState {}
class AuthSessionRestoring extends AuthState {}
class AuthLoading extends AuthState {}
class AuthAuthenticated extends AuthState {
  final User user;
  AuthAuthenticated(this.user);
}
class AuthUnauthenticated extends AuthState {}
class AuthFailure extends AuthState {
  final AppException error;
  AuthFailure(this.error);
}

// --- Dependencies ---
final storageServiceProvider = Provider<StorageService>((ref) => StorageService());
final authRepositoryProvider = Provider<AuthRepository>((ref) => AuthRepository());

// --- Auth Provider ---
final authProvider = NotifierProvider<AuthNotifier, AuthState>(() {
  return AuthNotifier();
});

class AuthNotifier extends Notifier<AuthState> {
  late final AuthRepository _repository;
  late final StorageService _storageService;

  @override
  AuthState build() {
    _repository = ref.watch(authRepositoryProvider);
    _storageService = ref.watch(storageServiceProvider);
    return AuthInitial();
  }

  /// Restores the user session based on stored JWT.
  Future<void> restoreSession() async {
    state = AuthSessionRestoring();
    try {
      final token = await _storageService.getToken();
      if (token == null || token.isEmpty) {
        state = AuthUnauthenticated();
        return;
      }
      
      // Token exists, validate it with backend
      final user = await _repository.getCurrentUser();
      state = AuthAuthenticated(user);
    } catch (e) {
      // If token is invalid (UnauthorizedException) or network fails, clear it.
      await _storageService.deleteToken();
      state = AuthUnauthenticated();
    }
  }

  /// Authenticates the user and stores the resulting JWT.
  Future<void> login(LoginRequest request) async {
    state = AuthLoading();
    try {
      final response = await _repository.login(request);
      
      if (response.data.token != null) {
        await _storageService.saveToken(response.data.token!);
      }
      
      state = AuthAuthenticated(response.data.user);
    } catch (e) {
      if (e is AppException) {
        state = AuthFailure(e);
      } else if (e is DioException && e.error is AppException) {
        state = AuthFailure(e.error as AppException);
      } else {
        state = AuthFailure(UnknownException(e.toString()));
      }
    }
  }

  /// Registers a new user and stores the resulting JWT.
  Future<void> register(RegisterRequest request) async {
    state = AuthLoading();
    try {
      final response = await _repository.register(request);
      
      if (response.data.token != null) {
        await _storageService.saveToken(response.data.token!);
      }
      
      state = AuthAuthenticated(response.data.user);
    } catch (e) {
      if (e is AppException) {
        state = AuthFailure(e);
      } else if (e is DioException && e.error is AppException) {
        state = AuthFailure(e.error as AppException);
      } else {
        state = AuthFailure(UnknownException(e.toString()));
      }
    }
  }

  /// Logs the user out and clears the stored JWT.
  Future<void> logout() async {
    state = AuthLoading();
    try {
      await _repository.logout();
    } catch (e) {
      // Backend logout failed (e.g. timeout), but we still proceed to clear local token
    } finally {
      await _storageService.deleteToken();
      state = AuthUnauthenticated();
    }
  }
}
