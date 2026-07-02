import 'package:dio/dio.dart';
import 'package:final_project/utils/app_logger.dart';

class LoggingInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    AppLogger.d(
      'REQUEST[${options.method}] => URL: ${options.uri}\n'
      'Headers: ${options.headers}\n'
      'Body: ${options.data}',
    );
    options.extra['start_time'] = DateTime.now().millisecondsSinceEpoch;
    super.onRequest(options, handler);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    final startTime = response.requestOptions.extra['start_time'] as int?;
    final duration = startTime != null ? DateTime.now().millisecondsSinceEpoch - startTime : -1;
    
    AppLogger.i(
      'RESPONSE[${response.statusCode}] => URL: ${response.requestOptions.uri}\n'
      'Duration: ${duration}ms\n'
      'Body: ${response.data}',
    );
    super.onResponse(response, handler);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    AppLogger.e(
      'ERROR[${err.response?.statusCode}] => URL: ${err.requestOptions.uri}\n'
      'Message: ${err.message}',
    );
    super.onError(err, handler);
  }
}
