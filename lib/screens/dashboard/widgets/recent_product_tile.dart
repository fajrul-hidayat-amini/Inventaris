import 'package:flutter/material.dart';
import 'package:final_project/models/entities/product.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/widgets/stock_badge.dart';

class RecentProductTile extends StatelessWidget {
  final Product product;

  const RecentProductTile({super.key, required this.product});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        title: Text(product.name, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text('SKU: ${product.sku} • ${product.categoryName ?? 'Unknown'}'),
        trailing: StockBadge(quantity: product.quantity),
        onTap: () {
          context.push('/products/${product.id}');
        },
      ),
    );
  }
}
