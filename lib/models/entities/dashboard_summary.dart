import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/product.dart';
part 'dashboard_summary.g.dart';

@JsonSerializable()
class DashboardSummary {
  @JsonKey(name: 'total_products')
  final int totalProducts;
  
  @JsonKey(name: 'total_categories')
  final int totalCategories;
  
  @JsonKey(name: 'low_stock_count')
  final int lowStockCount;
  
  @JsonKey(name: 'recent_products')
  final List<Product> recentProducts;

  const DashboardSummary({
    required this.totalProducts,
    required this.totalCategories,
    required this.lowStockCount,
    required this.recentProducts,
  });

  factory DashboardSummary.fromJson(Map<String, dynamic> json) => _$DashboardSummaryFromJson(json);
  Map<String, dynamic> toJson() => _$DashboardSummaryToJson(this);
}
