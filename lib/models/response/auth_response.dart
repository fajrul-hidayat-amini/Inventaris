import 'package:json_annotation/json_annotation.dart';
import 'package:final_project/models/entities/user.dart';

part 'auth_response.g.dart';

@JsonSerializable()
class AuthData {
  final User user;
  final String? token;

  const AuthData({
    required this.user,
    this.token,
  });

  factory AuthData.fromJson(Map<String, dynamic> json) => _$AuthDataFromJson(json);
  Map<String, dynamic> toJson() => _$AuthDataToJson(this);
}

@JsonSerializable()
class AuthResponse {
  final bool success;
  final String message;
  final AuthData data;

  const AuthResponse({
    required this.success,
    required this.message,
    required this.data,
  });

  factory AuthResponse.fromJson(Map<String, dynamic> json) => _$AuthResponseFromJson(json);
  Map<String, dynamic> toJson() => _$AuthResponseToJson(this);
}
