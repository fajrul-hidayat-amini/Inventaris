import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/category.dart';

part 'category_list_response.g.dart';

@JsonSerializable()
class CategoryListResponse {
  final bool success;
  final String message;
  final List<Category> data;

  const CategoryListResponse({
    required this.success,
    required this.message,
    required this.data,
  });

  factory CategoryListResponse.fromJson(Map<String, dynamic> json) => _$CategoryListResponseFromJson(json);
  Map<String, dynamic> toJson() => _$CategoryListResponseToJson(this);
}
