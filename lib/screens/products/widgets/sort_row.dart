import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/providers/product_provider.dart';

class SortRow extends ConsumerWidget {
  const SortRow({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.watch(productProvider);
    final sortField = ref.read(productProvider.notifier).sortField ?? 'created_at';
    final sortOrder = ref.read(productProvider.notifier).sortOrder ?? 'desc';
    final totalItems = ref.read(productProvider.notifier).totalItems;

    String sortDisplay = 'Newest';
    if (sortField == 'created_at' && sortOrder == 'desc') sortDisplay = 'Newest';
    if (sortField == 'created_at' && sortOrder == 'asc') sortDisplay = 'Oldest';
    if (sortField == 'price' && sortOrder == 'asc') sortDisplay = 'Price: Low to High';
    if (sortField == 'price' && sortOrder == 'desc') sortDisplay = 'Price: High to Low';
    if (sortField == 'name' && sortOrder == 'asc') sortDisplay = 'Name: A-Z';
    if (sortField == 'name' && sortOrder == 'desc') sortDisplay = 'Name: Z-A';
    if (sortField == 'quantity' && sortOrder == 'asc') sortDisplay = 'Stock: Low to High';
    if (sortField == 'quantity' && sortOrder == 'desc') sortDisplay = 'Stock: High to Low';

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            '$totalItems Products',
            style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey),
          ),
          TextButton.icon(
            onPressed: () => _showSortSheet(context, ref, sortField, sortOrder),
            icon: const Icon(Icons.sort),
            label: Text(sortDisplay),
          ),
        ],
      ),
    );
  }

  void _showSortSheet(BuildContext context, WidgetRef ref, String currentField, String currentOrder) {
    showModalBottomSheet(
      context: context,
      builder: (context) {
        return SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ListTile(
                title: const Text('Newest'),
                trailing: currentField == 'created_at' && currentOrder == 'desc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'created_at', order: 'desc');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                title: const Text('Oldest'),
                trailing: currentField == 'created_at' && currentOrder == 'asc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'created_at', order: 'asc');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                title: const Text('Price: Low to High'),
                trailing: currentField == 'price' && currentOrder == 'asc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'price', order: 'asc');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                title: const Text('Price: High to Low'),
                trailing: currentField == 'price' && currentOrder == 'desc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'price', order: 'desc');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                title: const Text('Name: A-Z'),
                trailing: currentField == 'name' && currentOrder == 'asc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'name', order: 'asc');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                title: const Text('Stock: Low to High'),
                trailing: currentField == 'quantity' && currentOrder == 'asc' ? const Icon(Icons.check) : null,
                onTap: () {
                  ref.read(productProvider.notifier).changeSort(field: 'quantity', order: 'asc');
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        );
      },
    );
  }
}
