// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'dashboard_summary.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

DashboardSummary _$DashboardSummaryFromJson(Map<String, dynamic> json) =>
    DashboardSummary(
      totalProducts: (json['total_products'] as num).toInt(),
      totalCategories: (json['total_categories'] as num).toInt(),
      lowStockCount: (json['low_stock_count'] as num).toInt(),
      recentProducts: (json['recent_products'] as List<dynamic>)
          .map((e) => Product.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$DashboardSummaryToJson(DashboardSummary instance) =>
    <String, dynamic>{
      'total_products': instance.totalProducts,
      'total_categories': instance.totalCategories,
      'low_stock_count': instance.lowStockCount,
      'recent_products': instance.recentProducts,
    };
