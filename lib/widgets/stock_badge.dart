import 'package:flutter/material.dart';

class StockBadge extends StatelessWidget {
  final int quantity;

  const StockBadge({super.key, required this.quantity});

  @override
  Widget build(BuildContext context) {
    Color color;
    String text;

    if (quantity == 0) {
      color = Colors.red;
      text = 'OUT OF STOCK';
    } else if (quantity <= 10) {
      color = Colors.orange;
      text = 'LOW STOCK';
    } else {
      color = Colors.green;
      text = 'IN STOCK';
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color),
      ),
      child: Text(
        text,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }
}
