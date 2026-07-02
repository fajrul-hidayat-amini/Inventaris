import 'package:final_project/core/constants/api_constants.dart';
import 'package:final_project/models/entities/category.dart';
import 'package:final_project/models/request/create_category_request.dart';
import 'package:final_project/models/request/update_category_request.dart';
import 'package:final_project/models/response/category_response.dart';
import 'package:final_project/models/response/category_list_response.dart';
import 'package:final_project/services/http/dio_client.dart';

class CategoryRepository {
  final DioClient _dioClient;

  CategoryRepository({DioClient? dioClient}) : _dioClient = dioClient ?? DioClient();

  /// Fetches all categories from the backend.
  Future<List<Category>> getCategories() async {
    final response = await _dioClient.dio.get(ApiConstants.categories);
    final listResponse = CategoryListResponse.fromJson(response.data as Map<String, dynamic>);
    return listResponse.data;
  }

  /// Fetches a single category by its ID.
  Future<Category> getCategoryById(int id) async {
    final response = await _dioClient.dio.get('${ApiConstants.categories}/$id');
    final categoryResponse = CategoryResponse.fromJson(response.data as Map<String, dynamic>);
    return categoryResponse.data;
  }

  /// Creates a new category.
  Future<Category> createCategory(CreateCategoryRequest request) async {
    final response = await _dioClient.dio.post(
      ApiConstants.categories,
      data: request.toJson(),
    );
    final categoryResponse = CategoryResponse.fromJson(response.data as Map<String, dynamic>);
    return categoryResponse.data;
  }

  /// Updates an existing category by its ID.
  Future<Category> updateCategory(int id, UpdateCategoryRequest request) async {
    final response = await _dioClient.dio.put(
      '${ApiConstants.categories}/$id',
      data: request.toJson(),
    );
    final categoryResponse = CategoryResponse.fromJson(response.data as Map<String, dynamic>);
    return categoryResponse.data;
  }

  /// Deletes a category by its ID.
  Future<void> deleteCategory(int id) async {
    await _dioClient.dio.delete('${ApiConstants.categories}/$id');
  }
}
