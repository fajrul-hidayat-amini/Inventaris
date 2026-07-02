import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/providers/dashboard_provider.dart';
import 'package:final_project/core/widgets/app_error_view.dart';
import 'package:final_project/core/widgets/empty_state_view.dart';
import 'package:final_project/screens/dashboard/widgets/summary_card.dart';
import 'package:final_project/screens/dashboard/widgets/quick_action_card.dart';
import 'package:final_project/screens/dashboard/widgets/recent_product_tile.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(dashboardProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          await ref.read(dashboardProvider.notifier).refreshSummary();
        },
        child: ListView(
          padding: const EdgeInsets.all(16.0),
          children: [
            // Top section: Data dependent
            _buildDataDependentSection(context, ref, state),
            
            const SizedBox(height: 24),
            // Quick Actions (Instant)
            const Text('Quick Actions', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: QuickActionCard(
                    title: 'Add Product',
                    icon: Icons.add_box,
                    onTap: () => context.push('/products/create'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: QuickActionCard(
                    title: 'Categories',
                    icon: Icons.category,
                    onTap: () => context.push('/categories'), 
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 24),
            // Recent Activity (Data dependent)
            const Text('Recent Activity', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            _buildRecentActivitySection(context, state),
          ],
        ),
      ),
    );
  }

  Widget _buildDataDependentSection(BuildContext context, WidgetRef ref, DashboardState state) {
    if (state is DashboardInitial || state is DashboardLoading) {
      return const SizedBox(
        height: 120,
        child: Center(child: CircularProgressIndicator()), // Section-level loading
      );
    }
    
    if (state is DashboardFailure) {
      return AppErrorView(
        message: state.error.message,
        onRetry: () => ref.read(dashboardProvider.notifier).loadSummary(),
      );
    }

    if (state is DashboardLoaded) {
      final summary = state.summary;
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: SummaryCard(
                  title: 'Total Products',
                  value: summary.totalProducts.toString(),
                  icon: Icons.inventory_2,
                  color: Colors.blue,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: SummaryCard(
                  title: 'Categories',
                  value: summary.totalCategories.toString(),
                  icon: Icons.category,
                  color: Colors.purple,
                ),
              ),
            ],
          ),
          if (summary.lowStockCount > 0) ...[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.orange.shade100,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.orange.shade300),
              ),
              child: Row(
                children: [
                  Icon(Icons.warning_amber_rounded, color: Colors.orange.shade800),
                  const SizedBox(width: 12),
                  Text(
                    '${summary.lowStockCount} products are low in stock!',
                    style: TextStyle(color: Colors.orange.shade900, fontWeight: FontWeight.bold),
                  ),
                ],
              ),
            ),
          ],
        ],
      );
    }
    return const SizedBox.shrink();
  }

  Widget _buildRecentActivitySection(BuildContext context, DashboardState state) {
    if (state is DashboardInitial || state is DashboardLoading) {
      return const SizedBox(
        height: 100,
        child: Center(child: CircularProgressIndicator()), // Section-level loading
      );
    }
    if (state is DashboardFailure) {
      return const SizedBox.shrink(); // Error already shown in top section
    }
    if (state is DashboardLoaded) {
      final summary = state.summary;
      if (summary.recentProducts.isEmpty) {
        return const EmptyStateView(message: 'No recent products', icon: Icons.history);
      }
      return Column(
        children: summary.recentProducts.map((product) => RecentProductTile(product: product)).toList(),
      );
    }
    return const SizedBox.shrink();
  }
}
