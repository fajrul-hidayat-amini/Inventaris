import 'package:flutter_dotenv/flutter_dotenv.dart';

class AppConfig {
  AppConfig._();

  static String get baseUrl {
    return dotenv.env['BASE_URL'] ?? 'http://10.0.2.2:3000/api/v1';
  }

  static String get appName {
    return dotenv.env['APP_NAME'] ?? 'Inventory Management';
  }
}
