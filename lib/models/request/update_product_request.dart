import 'package:json_annotation/json_annotation.dart';

part 'update_product_request.g.dart';

@JsonSerializable()
class UpdateProductRequest {
  @JsonKey(name: 'category_id')
  final int categoryId;

  final String name;
  final String sku;
  final String? description;
  final double price;
  final int quantity;

  const UpdateProductRequest({
    required this.categoryId,
    required this.name,
    required this.sku,
    this.description,
    required this.price,
    required this.quantity,
  });

  factory UpdateProductRequest.fromJson(Map<String, dynamic> json) => _$UpdateProductRequestFromJson(json);
  Map<String, dynamic> toJson() => _$UpdateProductRequestToJson(this);
}
