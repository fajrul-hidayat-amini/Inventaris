import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:final_project/routes/route_names.dart';
import 'package:final_project/routes/auth_guard.dart';
import 'package:final_project/providers/auth_provider.dart';
import 'package:final_project/screens/auth/splash_screen.dart';
import 'package:final_project/screens/auth/login_screen.dart';
import 'package:final_project/screens/auth/register_screen.dart';
import 'package:final_project/screens/dashboard/dashboard_screen.dart';
import 'package:final_project/screens/categories/categories_screen.dart';
import 'package:final_project/screens/products/products_screen.dart';
import 'package:final_project/screens/products/product_form_screen.dart';
import 'package:final_project/screens/products/product_detail_screen.dart';
import 'package:final_project/screens/profile/profile_screen.dart';
import 'package:final_project/screens/unknown_route_screen.dart';
import 'package:final_project/core/shell/main_shell_scaffold.dart';
import 'package:final_project/models/entities/product.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authGuard = AuthGuard(ref);
  
  final notifier = ValueNotifier<AuthState>(ref.read(authProvider));
  ref.listen<AuthState>(authProvider, (previous, next) {
    notifier.value = next;
  });

  return GoRouter(
    initialLocation: RouteNames.splash,
    refreshListenable: notifier,
    redirect: authGuard.redirect,
    errorBuilder: (context, state) => const UnknownRouteScreen(),
    routes: [
      GoRoute(
        path: RouteNames.splash,
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: RouteNames.login,
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: RouteNames.register,
        builder: (context, state) => const RegisterScreen(),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return MainShellScaffold(navigationShell: navigationShell);
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: RouteNames.dashboard,
                builder: (context, state) => const DashboardScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: RouteNames.products,
                builder: (context, state) => const ProductsScreen(),
              ),
              GoRoute(
                path: '/products/create',
                builder: (context, state) => const ProductFormScreen(),
              ),
              GoRoute(
                path: '/products/:id',
                builder: (context, state) {
                  final id = int.parse(state.pathParameters['id']!);
                  return ProductDetailScreen(productId: id);
                },
              ),
              GoRoute(
                path: '/products/:id/edit',
                builder: (context, state) {
                  return ProductFormScreen(product: state.extra as Product?);
                },
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: RouteNames.categories,
                builder: (context, state) => const CategoriesScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: RouteNames.profile,
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),
    ],
  );
});
