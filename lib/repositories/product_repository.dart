import 'package:final_project/core/constants/api_constants.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:final_project/models/results/product_list_result.dart';
import 'package:final_project/models/request/create_product_request.dart';
import 'package:final_project/models/request/update_product_request.dart';
import 'package:final_project/models/response/product_response.dart';
import 'package:final_project/models/response/product_list_response.dart';
import 'package:final_project/services/http/dio_client.dart';

class ProductRepository {
  final DioClient _dioClient;

  ProductRepository({DioClient? dioClient}) : _dioClient = dioClient ?? DioClient();

  Future<ProductListResult> getProducts({
    String? search,
    int? categoryId,
    String? sort,
    String? order,
    int page = 1,
    int limit = 10,
  }) async {
    final Map<String, dynamic> queryParameters = {
      'page': page,
      'limit': limit,
    };

    if (search != null && search.trim().isNotEmpty) {
      queryParameters['search'] = search.trim();
    }
    if (categoryId != null) {
      queryParameters['category_id'] = categoryId;
    }
    if (sort != null && sort.trim().isNotEmpty) {
      queryParameters['sort'] = sort.trim();
    }
    if (order != null && order.trim().isNotEmpty) {
      queryParameters['order'] = order.trim();
    }

    final response = await _dioClient.dio.get(
      ApiConstants.products,
      queryParameters: queryParameters,
    );

    final listResponse = ProductListResponse.fromJson(response.data as Map<String, dynamic>);
    
    return ProductListResult(
      products: listResponse.data,
      pagination: listResponse.pagination,
    );
  }

  Future<Product> getProductById(int id) async {
    final response = await _dioClient.dio.get('${ApiConstants.products}/$id');
    final productResponse = ProductResponse.fromJson(response.data as Map<String, dynamic>);
    return productResponse.data;
  }

  Future<Product> createProduct(CreateProductRequest request) async {
    final response = await _dioClient.dio.post(
      ApiConstants.products,
      data: request.toJson(),
    );
    final productResponse = ProductResponse.fromJson(response.data as Map<String, dynamic>);
    return productResponse.data;
  }

  Future<Product> updateProduct(int id, UpdateProductRequest request) async {
    final response = await _dioClient.dio.put(
      '${ApiConstants.products}/$id',
      data: request.toJson(),
    );
    final productResponse = ProductResponse.fromJson(response.data as Map<String, dynamic>);
    return productResponse.data;
  }

  Future<void> deleteProduct(int id) async {
    await _dioClient.dio.delete('${ApiConstants.products}/$id');
  }
}
