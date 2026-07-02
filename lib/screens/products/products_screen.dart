import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/providers/product_provider.dart';
import 'package:final_project/widgets/product_card.dart';
import 'package:final_project/screens/products/widgets/product_search_bar.dart';
import 'package:final_project/screens/products/widgets/category_filter_row.dart';
import 'package:final_project/screens/products/widgets/sort_row.dart';
import 'package:final_project/widgets/delete_confirmation_dialog.dart';
import 'package:final_project/core/widgets/app_loading_indicator.dart';
import 'package:final_project/core/widgets/app_error_view.dart';
import 'package:final_project/core/widgets/empty_state_view.dart';
import 'package:final_project/models/entities/product.dart';
// import 'package:final_project/screens/products/product_form_screen.dart'; // Future phase
// import 'package:final_project/screens/products/product_detail_screen.dart'; // Future phase

class ProductsScreen extends ConsumerStatefulWidget {
  const ProductsScreen({super.key});

  @override
  ConsumerState<ProductsScreen> createState() => _ProductsScreenState();
}

class _ProductsScreenState extends ConsumerState<ProductsScreen> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final state = ref.read(productProvider);
      if (state is ProductInitial) {
        ref.read(productProvider.notifier).loadProducts();
      }
    });
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 200) {
      ref.read(productProvider.notifier).loadNextPage();
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(productProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Products'),
      ),
      body: _buildBody(state),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          context.push('/products/create');
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildBody(ProductState state) {
    return Column(
      children: [
        const ProductSearchBar(),
        const CategoryFilterRow(),
        const SortRow(),
        Expanded(
          child: _buildListState(state),
        ),
      ],
    );
  }

  Widget _buildListState(ProductState state) {
    if (state is ProductLoading || state is ProductInitial) {
      return const AppLoadingIndicator();
    } else if (state is ProductEmpty) {
      return RefreshIndicator(
        onRefresh: () => ref.read(productProvider.notifier).refreshProducts(),
        child: LayoutBuilder(
          builder: (context, constraints) => SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            child: SizedBox(
              height: constraints.maxHeight,
              child: const EmptyStateView(
                message: 'No products found.',
                icon: Icons.inventory,
              ),
            ),
          ),
        ),
      );
    } else if (state is ProductFailure) {
      return AppErrorView(
        message: state.error.message,
        onRetry: () => ref.read(productProvider.notifier).loadProducts(),
      );
    } else if (state is ProductLoaded || state is ProductRefreshing || state is ProductLoadingMore) {
      List<Product> products = [];
      if (state is ProductLoaded) products = state.products;
      if (state is ProductRefreshing) products = state.products;
      if (state is ProductLoadingMore) products = state.products;

      return RefreshIndicator(
        onRefresh: () => ref.read(productProvider.notifier).refreshProducts(),
        child: ListView.builder(
          controller: _scrollController,
          physics: const AlwaysScrollableScrollPhysics(),
          itemCount: state is ProductLoadingMore ? products.length + 1 : products.length,
          itemBuilder: (context, index) {
            if (index == products.length) {
              return const Padding(
                padding: EdgeInsets.all(16.0),
                child: Center(child: CircularProgressIndicator()),
              );
            }
            final product = products[index];
            return ProductCard(
              product: product,
              onTap: () {
                context.push('/products/${product.id}');
              },
              onEdit: () {
                context.push('/products/${product.id}/edit', extra: product);
              },
              onDelete: () {
                showDialog(
                  context: context,
                  barrierDismissible: false,
                  builder: (context) => DeleteConfirmationDialog(
                    title: 'Delete Product',
                    message: 'Are you sure you want to delete "${product.name}"?\nThis cannot be undone.',
                    onConfirm: () => ref.read(productProvider.notifier).deleteProduct(product.id),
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
