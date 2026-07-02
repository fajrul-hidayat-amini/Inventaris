class ApiConstants {
  ApiConstants._();

  static const String apiVersion = 'v1';
  
  // Endpoints
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String logout = '/auth/logout';
  static const String me = '/auth/me';
  static const String categories = '/categories';
  static const String products = '/products';

  // Timeouts
  static const int connectTimeout = 15000; // 15 seconds
  static const int receiveTimeout = 15000; // 15 seconds

  // Pagination
  static const int defaultPage = 1;
  static const int defaultLimit = 20;
}
