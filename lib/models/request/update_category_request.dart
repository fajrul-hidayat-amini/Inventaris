import 'package:json_annotation/json_annotation.dart';

part 'update_category_request.g.dart';

@JsonSerializable()
class UpdateCategoryRequest {
  final String name;
  final String? description;

  const UpdateCategoryRequest({
    required this.name,
    this.description,
  });

  factory UpdateCategoryRequest.fromJson(Map<String, dynamic> json) => _$UpdateCategoryRequestFromJson(json);
  Map<String, dynamic> toJson() => _$UpdateCategoryRequestToJson(this);
}
