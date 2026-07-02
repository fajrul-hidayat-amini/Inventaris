import 'package:final_project/models/entities/product.dart';
import 'package:final_project/models/response/pagination_data.dart';

class ProductListResult {
  final List<Product> products;
  final PaginationData pagination;

  const ProductListResult({
    required this.products,
    required this.pagination,
  });
}
