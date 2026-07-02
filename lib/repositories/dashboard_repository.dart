import 'package:dio/dio.dart';
import 'package:final_project/services/http/dio_client.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';
import 'package:final_project/models/entities/dashboard_summary.dart';
import 'package:final_project/models/response/dashboard_response.dart';

class DashboardRepository {
  final DioClient _dioClient;

  DashboardRepository({DioClient? dioClient}) : _dioClient = dioClient ?? DioClient();

  Future<DashboardSummary> getSummary() async {
    final response = await _dioClient.dio.get('/dashboard/summary');
    final dashboardResponse = DashboardResponse.fromJson(response.data);
    return dashboardResponse.data;
  }
}
