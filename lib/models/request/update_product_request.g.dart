// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'update_product_request.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

UpdateProductRequest _$UpdateProductRequestFromJson(
  Map<String, dynamic> json,
) => UpdateProductRequest(
  categoryId: (json['category_id'] as num).toInt(),
  name: json['name'] as String,
  sku: json['sku'] as String,
  description: json['description'] as String?,
  price: (json['price'] as num).toDouble(),
  quantity: (json['quantity'] as num).toInt(),
);

Map<String, dynamic> _$UpdateProductRequestToJson(
  UpdateProductRequest instance,
) => <String, dynamic>{
  'category_id': instance.categoryId,
  'name': instance.name,
  'sku': instance.sku,
  'description': instance.description,
  'price': instance.price,
  'quantity': instance.quantity,
};
