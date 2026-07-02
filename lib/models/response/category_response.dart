import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/category.dart';

part 'category_response.g.dart';

@JsonSerializable()
class CategoryResponse {
  final bool success;
  final String message;
  final Category data;

  const CategoryResponse({
    required this.success,
    required this.message,
    required this.data,
  });

  factory CategoryResponse.fromJson(Map<String, dynamic> json) => _$CategoryResponseFromJson(json);
  Map<String, dynamic> toJson() => _$CategoryResponseToJson(this);
}
