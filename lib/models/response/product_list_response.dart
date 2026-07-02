import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:final_project/models/response/pagination_data.dart';

part 'product_list_response.g.dart';

@JsonSerializable()
class ProductListResponse {
  final bool success;
  final String message;
  final List<Product> data;
  final PaginationData pagination;

  const ProductListResponse({
    required this.success,
    required this.message,
    required this.data,
    required this.pagination,
  });

  factory ProductListResponse.fromJson(Map<String, dynamic> json) => _$ProductListResponseFromJson(json);
  Map<String, dynamic> toJson() => _$ProductListResponseToJson(this);
}
