import 'package:dio/dio.dart';
import 'package:final_project/config/app_config.dart';
import 'package:final_project/core/constants/api_constants.dart';
import 'package:final_project/services/storage/storage_service.dart';
import 'package:final_project/services/http/interceptors/auth_interceptor.dart';
import 'package:final_project/services/http/interceptors/logging_interceptor.dart';
import 'package:final_project/services/http/interceptors/error_interceptor.dart';

class DioClient {
  static final DioClient _instance = DioClient._internal();
  late final Dio dio;

  factory DioClient() {
    return _instance;
  }

  DioClient._internal() {
    dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.baseUrl,
        connectTimeout: const Duration(milliseconds: ApiConstants.connectTimeout),
        receiveTimeout: const Duration(milliseconds: ApiConstants.receiveTimeout),
        sendTimeout: const Duration(milliseconds: ApiConstants.connectTimeout),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    // Assembly order matters!
    dio.interceptors.addAll([
      AuthInterceptor(StorageService()), // Injects token before sending
      LoggingInterceptor(),              // Logs request (with token) and response
      ErrorInterceptor(),                // Catches errors globally and maps them
    ]);
  }
}
