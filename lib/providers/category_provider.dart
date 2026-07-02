import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';
import 'package:final_project/models/entities/category.dart';
import 'package:final_project/models/request/create_category_request.dart';
import 'package:final_project/models/request/update_category_request.dart';
import 'package:final_project/repositories/category_repository.dart';

// --- Category State Definitions ---
sealed class CategoryState {}

class CategoryInitial extends CategoryState {}
class CategoryLoading extends CategoryState {}
class CategoryEmpty extends CategoryState {}
class CategoryLoaded extends CategoryState {
  final List<Category> categories;
  CategoryLoaded(this.categories);
}
class CategoryRefreshing extends CategoryState {
  final List<Category> categories;
  CategoryRefreshing(this.categories);
}
class CategoryFailure extends CategoryState {
  final AppException error;
  CategoryFailure(this.error);
}

// --- Dependencies ---
final categoryRepositoryProvider = Provider<CategoryRepository>((ref) => CategoryRepository());

// --- Provider ---
final categoryProvider = NotifierProvider<CategoryNotifier, CategoryState>(() {
  return CategoryNotifier();
});

class CategoryNotifier extends Notifier<CategoryState> {
  late final CategoryRepository _repository;

  @override
  CategoryState build() {
    _repository = ref.watch(categoryRepositoryProvider);
    return CategoryInitial();
  }

  /// Initial load of categories.
  Future<void> loadCategories() async {
    state = CategoryLoading();
    await _fetchCategories();
  }

  /// Soft reload of categories (keeps existing items on screen).
  Future<void> refreshCategories() async {
    if (state is CategoryLoaded) {
      state = CategoryRefreshing((state as CategoryLoaded).categories);
    } else {
      state = CategoryLoading();
    }
    await _fetchCategories();
  }

  Future<void> _fetchCategories() async {
    try {
      final categories = await _repository.getCategories();
      if (categories.isEmpty) {
        state = CategoryEmpty();
      } else {
        state = CategoryLoaded(categories);
      }
    } on AppException catch (e) {
      state = CategoryFailure(e);
    }
  }

  /// Creates a category and reloads the list automatically.
  Future<void> createCategory(CreateCategoryRequest request) async {
    if (state is CategoryLoaded) {
      state = CategoryRefreshing((state as CategoryLoaded).categories);
    } else {
      state = CategoryLoading();
    }

    try {
      await _repository.createCategory(request);
      await _fetchCategories();
    } on AppException catch (e) {
      state = CategoryFailure(e);
    }
  }

  /// Updates a category and reloads the list automatically.
  Future<void> updateCategory(int id, UpdateCategoryRequest request) async {
    if (state is CategoryLoaded) {
      state = CategoryRefreshing((state as CategoryLoaded).categories);
    } else {
      state = CategoryLoading();
    }

    try {
      await _repository.updateCategory(id, request);
      await _fetchCategories();
    } on AppException catch (e) {
      state = CategoryFailure(e);
    }
  }

  /// Deletes a category and reloads the list automatically.
  Future<void> deleteCategory(int id) async {
    if (state is CategoryLoaded) {
      state = CategoryRefreshing((state as CategoryLoaded).categories);
    } else {
      state = CategoryLoading();
    }

    try {
      await _repository.deleteCategory(id);
      await _fetchCategories();
    } on AppException catch (e) {
      state = CategoryFailure(e);
    }
  }
}
