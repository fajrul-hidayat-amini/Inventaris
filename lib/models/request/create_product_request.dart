import 'package:json_annotation/json_annotation.dart';

part 'create_product_request.g.dart';

@JsonSerializable()
class CreateProductRequest {
  @JsonKey(name: 'category_id')
  final int categoryId;

  final String name;
  final String sku;
  final String? description;
  final double price; // Backend POST expects a numeric double
  final int quantity;

  const CreateProductRequest({
    required this.categoryId,
    required this.name,
    required this.sku,
    this.description,
    required this.price,
    required this.quantity,
  });

  factory CreateProductRequest.fromJson(Map<String, dynamic> json) => _$CreateProductRequestFromJson(json);
  Map<String, dynamic> toJson() => _$CreateProductRequestToJson(this);
}
