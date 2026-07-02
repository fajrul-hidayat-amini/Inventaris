import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/providers/category_provider.dart';
import 'package:final_project/providers/product_provider.dart';
import 'package:final_project/models/entities/category.dart';

class CategoryFilterRow extends ConsumerWidget {
  const CategoryFilterRow({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final categoryState = ref.watch(categoryProvider);
    ref.watch(productProvider); // Rebuild when product state changes
    final selectedCategoryId = ref.read(productProvider.notifier).selectedCategoryId;

    List<Category> categories = [];
    if (categoryState is CategoryLoaded) {
      categories = categoryState.categories;
    } else if (categoryState is CategoryRefreshing) {
      categories = categoryState.categories;
    }

    return SizedBox(
      height: 50,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: [
          Padding(
            padding: const EdgeInsets.only(right: 8.0),
            child: ChoiceChip(
              label: const Text('All'),
              selected: selectedCategoryId == null,
              onSelected: (selected) {
                if (selected) {
                  ref.read(productProvider.notifier).changeCategory(null);
                }
              },
            ),
          ),
          ...categories.map((category) {
            return Padding(
              padding: const EdgeInsets.only(right: 8.0),
              child: ChoiceChip(
                label: Text(category.name),
                selected: selectedCategoryId == category.id,
                onSelected: (selected) {
                  if (selected) {
                    ref.read(productProvider.notifier).changeCategory(category.id);
                  }
                },
              ),
            );
          }),
        ],
      ),
    );
  }
}
