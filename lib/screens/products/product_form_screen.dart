import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/providers/product_provider.dart';
import 'package:final_project/providers/category_provider.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:final_project/models/entities/category.dart';
import 'package:final_project/models/request/create_product_request.dart';
import 'package:final_project/models/request/update_product_request.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';

class ProductFormScreen extends ConsumerStatefulWidget {
  final Product? product;

  const ProductFormScreen({super.key, this.product});

  @override
  ConsumerState<ProductFormScreen> createState() => _ProductFormScreenState();
}

class _ProductFormScreenState extends ConsumerState<ProductFormScreen> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _skuController;
  late TextEditingController _descriptionController;
  late TextEditingController _priceController;
  late TextEditingController _quantityController;

  int? _selectedCategoryId;
  bool _isLoading = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(text: widget.product?.name ?? '');
    _skuController = TextEditingController(text: widget.product?.sku ?? '');
    _descriptionController = TextEditingController(text: widget.product?.description ?? '');
    _priceController = TextEditingController(text: widget.product?.price ?? '');
    _quantityController = TextEditingController(text: widget.product != null ? widget.product!.quantity.toString() : '');
    
    _selectedCategoryId = widget.product?.categoryId;

    WidgetsBinding.instance.addPostFrameCallback((_) {
      // Ensure categories are loaded
      final categoryState = ref.read(categoryProvider);
      if (categoryState is! CategoryLoaded && categoryState is! CategoryRefreshing) {
        ref.read(categoryProvider.notifier).loadCategories();
      }
    });
  }

  @override
  void dispose() {
    _nameController.dispose();
    _skuController.dispose();
    _descriptionController.dispose();
    _priceController.dispose();
    _quantityController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedCategoryId == null) {
      setState(() {
        _errorMessage = 'Category is required';
      });
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final name = _nameController.text.trim();
      final sku = _skuController.text.trim();
      final description = _descriptionController.text.trim().isEmpty ? null : _descriptionController.text.trim();
      final price = double.parse(_priceController.text.trim());
      final quantity = int.parse(_quantityController.text.trim());

      if (widget.product == null) {
        final request = CreateProductRequest(
          name: name,
          sku: sku,
          categoryId: _selectedCategoryId!,
          description: description,
          price: price,
          quantity: quantity,
        );
        await ref.read(productProvider.notifier).createProduct(request);
      } else {
        final request = UpdateProductRequest(
          name: name,
          sku: sku,
          categoryId: _selectedCategoryId!,
          description: description,
          price: price,
          quantity: quantity,
        );
        await ref.read(productProvider.notifier).updateProduct(widget.product!.id, request);
      }
      
      final state = ref.read(productProvider);
      if (state is ProductFailure) {
        if (mounted) {
          setState(() {
            _errorMessage = state.error.message;
            _isLoading = false;
          });
        }
      } else {
        if (mounted) context.pop();
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          if (e is AppException) {
            _errorMessage = e.message;
          } else {
            _errorMessage = 'An unexpected error occurred';
          }
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final categoryState = ref.watch(categoryProvider);
    List<Category> categories = [];
    if (categoryState is CategoryLoaded) {
      categories = categoryState.categories;
    } else if (categoryState is CategoryRefreshing) {
      categories = categoryState.categories;
    }

    // Ensure selected category ID exists in the list to prevent dropdown errors
    if (categories.isNotEmpty && _selectedCategoryId != null) {
      if (!categories.any((c) => c.id == _selectedCategoryId)) {
        _selectedCategoryId = null; // Reset if not found
      }
    }

    return PopScope(
      canPop: !_isLoading,
      child: Scaffold(
        appBar: AppBar(
          title: Text(widget.product == null ? 'Create Product' : 'Edit Product'),
        ),
        body: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_errorMessage != null)
                  Container(
                    padding: const EdgeInsets.all(12),
                    margin: const EdgeInsets.only(bottom: 16),
                    decoration: BoxDecoration(
                      color: Colors.red.shade100,
                      borderRadius: BorderRadius.circular(8)
                    ),
                    child: Text(
                      _errorMessage!,
                      style: TextStyle(color: Colors.red.shade900),
                    ),
                  ),
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(labelText: 'Product Name', border: OutlineInputBorder()),
                  enabled: !_isLoading,
                  maxLength: 100,
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) return 'Name is required';
                    if (value.trim().length < 2) return 'Name must be at least 2 characters';
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _skuController,
                  decoration: const InputDecoration(labelText: 'SKU', border: OutlineInputBorder()),
                  enabled: !_isLoading,
                  maxLength: 100,
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) return 'SKU is required';
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<int>(
                  value: _selectedCategoryId,
                  decoration: const InputDecoration(labelText: 'Category', border: OutlineInputBorder()),
                  items: categories.map((c) {
                    return DropdownMenuItem(value: c.id, child: Text(c.name));
                  }).toList(),
                  onChanged: _isLoading ? null : (val) {
                    setState(() {
                      _selectedCategoryId = val;
                    });
                  },
                  validator: (value) => value == null ? 'Category is required' : null,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _descriptionController,
                  decoration: const InputDecoration(labelText: 'Description (Optional)', border: OutlineInputBorder()),
                  enabled: !_isLoading,
                  maxLines: 3,
                  maxLength: 500,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _priceController,
                  decoration: const InputDecoration(labelText: 'Price', prefixText: '\$ ', border: OutlineInputBorder()),
                  enabled: !_isLoading,
                  keyboardType: const TextInputType.numberWithOptions(decimal: true),
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) return 'Price is required';
                    final price = double.tryParse(value.trim());
                    if (price == null) return 'Enter a valid number';
                    if (price <= 0) return 'Price must be greater than zero';
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _quantityController,
                  decoration: const InputDecoration(labelText: 'Quantity', border: OutlineInputBorder()),
                  enabled: !_isLoading,
                  keyboardType: TextInputType.number,
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) return 'Quantity is required';
                    final qty = int.tryParse(value.trim());
                    if (qty == null) return 'Enter a valid integer';
                    if (qty < 0) return 'Quantity cannot be negative';
                    return null;
                  },
                ),
                const SizedBox(height: 32),
                ElevatedButton(
                  onPressed: _isLoading ? null : _submit,
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: _isLoading 
                      ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
                      : const Text('Save'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
