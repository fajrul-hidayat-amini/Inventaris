import 'package:dio/dio.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';

class ErrorInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    AppException appException;

    switch (err.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.connectionError:
        appException = NetworkException('Connection timeout or no internet connection.');
        break;
      case DioExceptionType.badResponse:
        final statusCode = err.response?.statusCode;
        final responseData = err.response?.data;
        final message = responseData is Map<String, dynamic> ? responseData['message'] : 'Server error';

        if (statusCode == 400 || statusCode == 422) {
          final errors = responseData is Map<String, dynamic> ? (responseData['errors'] as Map<String, dynamic>?) : null;
          final mappedErrors = <String, List<dynamic>>{};
          if (errors != null) {
            errors.forEach((key, value) {
              if (value is List) {
                mappedErrors[key] = value;
              } else {
                mappedErrors[key] = [value];
              }
            });
          }
          appException = ValidationException(message ?? 'Validation failed.', errors: mappedErrors);
        } else if (statusCode == 401 || statusCode == 403) {
          appException = UnauthorizedException(message ?? 'Unauthorized access.');
        } else if (statusCode == 404) {
          appException = ServerException(message ?? 'Resource not found.', statusCode: 404);
        } else if (statusCode != null && statusCode >= 500) {
          appException = ServerException(message ?? 'Internal server error.', statusCode: statusCode);
        } else {
          appException = UnknownException(message ?? 'An unknown error occurred.', statusCode: statusCode);
        }
        break;
      case DioExceptionType.cancel:
        appException = UnknownException('Request was cancelled.');
        break;
      case DioExceptionType.badCertificate:
        appException = NetworkException('Bad certificate.');
        break;
      case DioExceptionType.unknown:
      default:
        appException = UnknownException('An unexpected error occurred.');
        break;
    }

    throw appException;
  }
}
