import 'package:json_annotation/json_annotation.dart';

part 'product.g.dart';

@JsonSerializable()
class Product {
  final int id;

  @JsonKey(name: 'category_id')
  final int categoryId;

  @JsonKey(name: 'category_name')
  final String? categoryName;

  final String name;
  final String sku;
  final String? description;
  final String price; // Backend pg returns DECIMAL as String
  final int quantity;

  @JsonKey(name: 'created_at')
  final DateTime? createdAt;

  @JsonKey(name: 'updated_at')
  final DateTime? updatedAt;

  const Product({
    required this.id,
    required this.categoryId,
    this.categoryName,
    required this.name,
    required this.sku,
    this.description,
    required this.price,
    required this.quantity,
    this.createdAt,
    this.updatedAt,
  });

  factory Product.fromJson(Map<String, dynamic> json) => _$ProductFromJson(json);
  Map<String, dynamic> toJson() => _$ProductToJson(this);
}
