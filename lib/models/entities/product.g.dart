// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'product.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Product _$ProductFromJson(Map<String, dynamic> json) => Product(
  id: (json['id'] as num).toInt(),
  categoryId: (json['category_id'] as num).toInt(),
  categoryName: json['category_name'] as String?,
  name: json['name'] as String,
  sku: json['sku'] as String,
  description: json['description'] as String?,
  price: json['price'] as String,
  quantity: (json['quantity'] as num).toInt(),
  createdAt: json['created_at'] == null
      ? null
      : DateTime.parse(json['created_at'] as String),
  updatedAt: json['updated_at'] == null
      ? null
      : DateTime.parse(json['updated_at'] as String),
);

Map<String, dynamic> _$ProductToJson(Product instance) => <String, dynamic>{
  'id': instance.id,
  'category_id': instance.categoryId,
  'category_name': instance.categoryName,
  'name': instance.name,
  'sku': instance.sku,
  'description': instance.description,
  'price': instance.price,
  'quantity': instance.quantity,
  'created_at': instance.createdAt?.toIso8601String(),
  'updated_at': instance.updatedAt?.toIso8601String(),
};
