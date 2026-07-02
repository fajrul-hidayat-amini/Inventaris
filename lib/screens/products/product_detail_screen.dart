import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:final_project/providers/product_provider.dart';
import 'package:final_project/core/widgets/app_loading_indicator.dart';
import 'package:final_project/core/widgets/app_error_view.dart';
import 'package:final_project/core/widgets/empty_state_view.dart';
import 'package:final_project/widgets/stock_badge.dart';
import 'package:final_project/widgets/delete_confirmation_dialog.dart';

class ProductDetailScreen extends ConsumerStatefulWidget {
  final int productId;

  const ProductDetailScreen({super.key, required this.productId});

  @override
  ConsumerState<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends ConsumerState<ProductDetailScreen> {
  Product? _product;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadProduct();
  }

  Future<void> _loadProduct() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final product = await ref.read(productProvider.notifier).getProductById(widget.productId);
      if (mounted) {
        if (product != null) {
          setState(() {
            _product = product;
            _isLoading = false;
          });
        } else {
          setState(() {
            _error = 'Product not found.';
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Failed to load product details.';
          _isLoading = false;
        });
      }
    }
  }

  void _onEdit() {
    if (_product != null) {
      context.push('/products/${_product!.id}/edit', extra: _product);
    }
  }

  void _onDelete() {
    if (_product != null) {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (context) => DeleteConfirmationDialog(
          title: 'Delete Product',
          message: 'Are you sure you want to delete "${_product!.name}"?\nThis cannot be undone.',
          onConfirm: () async {
            await ref.read(productProvider.notifier).deleteProduct(_product!.id);
            if (context.mounted) {
              context.pop();
              context.pop(); // Pop the detail screen to return to list
            }
          },
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: const Text('Product Details')),
        body: const AppLoadingIndicator(),
      );
    }

    if (_error != null || _product == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Product Details')),
        body: AppErrorView(
          message: _error ?? 'An unexpected error occurred.',
          onRetry: _loadProduct,
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Product Details'),
        actions: [
          IconButton(
            icon: const Icon(Icons.edit),
            onPressed: _onEdit,
          ),
          IconButton(
            icon: const Icon(Icons.delete, color: Colors.red),
            onPressed: _onDelete,
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Header
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _product!.name,
                        style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'SKU: ${_product!.sku}',
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(color: Colors.grey),
                      ),
                    ],
                  ),
                ),
                StockBadge(quantity: _product!.quantity),
              ],
            ),
            const SizedBox(height: 24),
            // Information Card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Information', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const Divider(),
                    const SizedBox(height: 8),
                    _buildInfoRow('Category', _product!.categoryName ?? 'Unknown'),
                    const SizedBox(height: 12),
                    _buildInfoRow('Price', '\$${double.parse(_product!.price).toStringAsFixed(2)}'),
                    const SizedBox(height: 12),
                    _buildInfoRow('Quantity', '${_product!.quantity} units'),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            // Description Card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Description', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const Divider(),
                    const SizedBox(height: 8),
                    if (_product!.description == null || _product!.description!.isEmpty)
                      const EmptyStateView(message: 'No description provided', icon: Icons.description)
                    else
                      Text(
                        _product!.description!,
                        style: const TextStyle(fontSize: 16, height: 1.5),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 32),
            // Action Buttons
            ElevatedButton.icon(
              onPressed: _onEdit,
              icon: const Icon(Icons.edit),
              label: const Text('Edit Product'),
            ),
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: _onDelete,
              icon: const Icon(Icons.delete, color: Colors.red),
              label: const Text('Delete Product', style: TextStyle(color: Colors.red)),
              style: OutlinedButton.styleFrom(
                side: const BorderSide(color: Colors.red),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(color: Colors.grey, fontSize: 16)),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
      ],
    );
  }
}
