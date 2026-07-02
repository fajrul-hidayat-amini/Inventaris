// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'create_product_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

CreateProductRequest _$CreateProductRequestFromJson(
  Map<String, dynamic> json,
) => CreateProductRequest(
  categoryId: (json['category_id'] as num).toInt(),
  name: json['name'] as String,
  sku: json['sku'] as String,
  description: json['description'] as String?,
  price: (json['price'] as num).toDouble(),
  quantity: (json['quantity'] as num).toInt(),
);

Map<String, dynamic> _$CreateProductRequestToJson(
  CreateProductRequest instance,
) => <String, dynamic>{
  'category_id': instance.categoryId,
  'name': instance.name,
  'sku': instance.sku,
  'description': instance.description,
  'price': instance.price,
  'quantity': instance.quantity,
};
