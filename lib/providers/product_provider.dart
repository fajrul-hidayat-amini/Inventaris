import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';
import 'package:final_project/core/constants/api_constants.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:final_project/models/request/create_product_request.dart';
import 'package:final_project/models/request/update_product_request.dart';
import 'package:final_project/repositories/product_repository.dart';

sealed class ProductState {}

class ProductInitial extends ProductState {}

class ProductLoading extends ProductState {}

class ProductLoaded extends ProductState {
  final List<Product> products;
  ProductLoaded(this.products);
}

class ProductRefreshing extends ProductState {
  final List<Product> products;
  ProductRefreshing(this.products);
}

class ProductLoadingMore extends ProductState {
  final List<Product> products;
  ProductLoadingMore(this.products);
}

class ProductEmpty extends ProductState {}

class ProductFailure extends ProductState {
  final AppException error;
  ProductFailure(this.error);
}

final productRepositoryProvider = Provider<ProductRepository>((ref) {
  return ProductRepository();
});

final productProvider = NotifierProvider<ProductNotifier, ProductState>(() {
  return ProductNotifier();
});

class ProductNotifier extends Notifier<ProductState> {
  late ProductRepository _repository;

  String? _searchKeyword;
  int? _selectedCategoryId;
  String? _sortField;
  String? _sortOrder;

  int _currentPage = 1;
  final int _pageLimit = ApiConstants.defaultLimit;
  int _totalPages = 1;
  int _totalItems = 0;
  int get totalItems => _totalItems;
  bool _hasReachedMax = false;

  List<Product> _products = [];
  
  Timer? _debounceTimer;

  // Getters for UI access
  String? get searchKeyword => _searchKeyword;
  int? get selectedCategoryId => _selectedCategoryId;
  String? get sortField => _sortField;
  String? get sortOrder => _sortOrder;
  bool get hasReachedMax => _hasReachedMax;
  List<Product> get products => _products;

  @override
  ProductState build() {
    _repository = ref.watch(productRepositoryProvider);
    return ProductInitial();
  }

  Future<void> loadProducts() async {
    state = ProductLoading();
    _currentPage = 1;
    _products.clear();
    await _fetchData();
  }

  Future<void> refreshProducts() async {
    if (state is ProductLoading) return;
    
    // Reload current query. Do not clear search, filter, sort.
    _currentPage = 1;
    if (_products.isNotEmpty) {
      state = ProductRefreshing(List.from(_products));
    } else {
      state = ProductLoading();
    }
    await _fetchData();
  }

  Future<void> loadNextPage() async {
    if (_hasReachedMax) return;
    if (state is ProductLoading || state is ProductLoadingMore || state is ProductRefreshing) return;

    _currentPage++;
    state = ProductLoadingMore(List.from(_products));
    await _fetchData(isAppending: true);
  }

  Future<void> search(String keyword, {bool immediate = false}) async {
    _debounceTimer?.cancel();

    void executeSearch() async {
      _searchKeyword = keyword.trim().isEmpty ? null : keyword.trim();
      _currentPage = 1;
      if (_products.isNotEmpty) {
        state = ProductRefreshing(List.from(_products));
      } else {
        state = ProductLoading();
      }
      await _fetchData();
    }

    if (immediate) {
      executeSearch();
    } else {
      _debounceTimer = Timer(const Duration(milliseconds: 500), executeSearch);
    }
  }

  Future<void> changeCategory(int? categoryId) async {
    if (_selectedCategoryId == categoryId) return;
    _selectedCategoryId = categoryId;
    _currentPage = 1;
    if (_products.isNotEmpty) {
      state = ProductRefreshing(List.from(_products));
    } else {
      state = ProductLoading();
    }
    await _fetchData();
  }

  Future<void> changeSort({required String field, required String order}) async {
    _sortField = field;
    _sortOrder = order;
    _currentPage = 1;
    if (_products.isNotEmpty) {
      state = ProductRefreshing(List.from(_products));
    } else {
      state = ProductLoading();
    }
    await _fetchData();
  }

  Future<void> createProduct(CreateProductRequest request) async {
    try {
      await _repository.createProduct(request);
      await refreshProducts();
    } on AppException catch (e) {
      state = ProductFailure(e);
    }
  }

  Future<void> updateProduct(int id, UpdateProductRequest request) async {
    try {
      await _repository.updateProduct(id, request);
      await refreshProducts();
    } on AppException catch (e) {
      state = ProductFailure(e);
    }
  }

  Future<void> deleteProduct(int id) async {
    try {
      await _repository.deleteProduct(id);
      await refreshProducts();
    } on AppException catch (e) {
      state = ProductFailure(e);
    }
  }

  Future<Product?> getProductById(int id) async {
    try {
      return _products.firstWhere((p) => p.id == id);
    } catch (_) {
      try {
        return await _repository.getProductById(id);
      } catch (_) {
        return null;
      }
    }
  }

  Future<void> _fetchData({bool isAppending = false}) async {
    try {
      final result = await _repository.getProducts(
        search: _searchKeyword,
        categoryId: _selectedCategoryId,
        sort: _sortField,
        order: _sortOrder,
        page: _currentPage,
        limit: _pageLimit,
      );

      if (isAppending) {
        _products.addAll(result.products);
      } else {
        _products = List.from(result.products);
      }

      _totalPages = result.pagination.totalPages;
      _totalItems = result.pagination.totalItems;
      // Safeguard against totalPages being 0
      _hasReachedMax = _totalPages == 0 ? true : _currentPage >= _totalPages;

      if (_products.isEmpty) {
        state = ProductEmpty();
      } else {
        state = ProductLoaded(List.from(_products));
      }
    } on AppException catch (e) {
      state = ProductFailure(e);
    }
  }
}
