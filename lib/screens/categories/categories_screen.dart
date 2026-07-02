import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/providers/category_provider.dart';
import 'package:final_project/widgets/category_card.dart';
import 'package:final_project/core/widgets/app_loading_indicator.dart';
import 'package:final_project/core/widgets/app_error_view.dart';
import 'package:final_project/core/widgets/empty_state_view.dart';
import 'package:final_project/models/entities/category.dart';
import 'package:final_project/widgets/delete_confirmation_dialog.dart';
import 'package:final_project/screens/categories/category_form_screen.dart';

class CategoriesScreen extends ConsumerStatefulWidget {
  const CategoriesScreen({super.key});

  @override
  ConsumerState<CategoriesScreen> createState() => _CategoriesScreenState();
}

class _CategoriesScreenState extends ConsumerState<CategoriesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final state = ref.read(categoryProvider);
      if (state is CategoryInitial) {
        ref.read(categoryProvider.notifier).loadCategories();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(categoryProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Categories'),
      ),
      body: _buildBody(state),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => const CategoryFormScreen(),
            ),
          );
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildBody(CategoryState state) {
    if (state is CategoryLoading || state is CategoryInitial) {
      return const AppLoadingIndicator();
    } else if (state is CategoryEmpty) {
      return RefreshIndicator(
        onRefresh: () => ref.read(categoryProvider.notifier).refreshCategories(),
        child: LayoutBuilder(
          builder: (context, constraints) => SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            child: SizedBox(
              height: constraints.maxHeight,
              child: const EmptyStateView(
                message: 'No categories found. Create one!',
                icon: Icons.category,
              ),
            ),
          ),
        ),
      );
    } else if (state is CategoryFailure) {
      return AppErrorView(
        message: state.error.message,
        onRetry: () => ref.read(categoryProvider.notifier).loadCategories(),
      );
    } else if (state is CategoryLoaded || state is CategoryRefreshing) {
      List<Category> categories = [];
      if (state is CategoryLoaded) categories = state.categories;
      if (state is CategoryRefreshing) categories = state.categories;

      return RefreshIndicator(
        onRefresh: () => ref.read(categoryProvider.notifier).refreshCategories(),
        child: ListView.builder(
          physics: const AlwaysScrollableScrollPhysics(),
          itemCount: categories.length,
          itemBuilder: (context, index) {
            final category = categories[index];
            return CategoryCard(
              category: category,
              onEdit: () {
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (context) => CategoryFormScreen(category: category),
                  ),
                );
              },
              onDelete: () {
                showDialog(
                  context: context,
                  barrierDismissible: false,
                  builder: (context) => DeleteConfirmationDialog(
                    title: 'Delete Category',
                    message: 'Are you sure you want to delete "${category.name}"?\nThis cannot be undone.',
                    onConfirm: () => ref.read(categoryProvider.notifier).deleteCategory(category.id),
                  ),
                );
              },
            );
          },
        ),
      );
    }
    return const SizedBox.shrink();
  }
}
