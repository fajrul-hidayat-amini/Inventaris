import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/dashboard_summary.dart';
part 'dashboard_response.g.dart';

@JsonSerializable()
class DashboardResponse {
  final bool success;
  final DashboardSummary data;

  const DashboardResponse({
    required this.success,
    required this.data,
  });

  factory DashboardResponse.fromJson(Map<String, dynamic> json) => _$DashboardResponseFromJson(json);
}
