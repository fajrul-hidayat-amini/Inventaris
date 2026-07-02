import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/product.dart';

part 'product_response.g.dart';

@JsonSerializable()
class ProductResponse {
  final bool success;
  final String message;
  final Product data;

  const ProductResponse({
    required this.success,
    required this.message,
    required this.data,
  });

  factory ProductResponse.fromJson(Map<String, dynamic> json) => _$ProductResponseFromJson(json);
  Map<String, dynamic> toJson() => _$ProductResponseToJson(this);
}
