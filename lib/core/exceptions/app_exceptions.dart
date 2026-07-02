abstract class AppException implements Exception {
  final String message;
  final int? statusCode;

  AppException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

class NetworkException extends AppException {
  NetworkException(super.message, {super.statusCode});
}

class UnauthorizedException extends AppException {
  UnauthorizedException(super.message) : super(statusCode: 401);
}

class ValidationException extends AppException {
  final Map<String, List<dynamic>> errors;
  
  ValidationException(super.message, {this.errors = const {}}) : super(statusCode: 400);
}

class ServerException extends AppException {
  ServerException(super.message, {super.statusCode});
}

class UnknownException extends AppException {
  UnknownException(super.message, {super.statusCode});
}
