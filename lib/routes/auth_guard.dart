import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/routes/route_names.dart';
import 'package:final_project/providers/auth_provider.dart';

class AuthGuard {
  final Ref _ref;

  AuthGuard(this._ref);

  FutureOr<String?> redirect(BuildContext context, GoRouterState state) {
    final authState = _ref.read(authProvider);
    final isGoingToLogin = state.matchedLocation == RouteNames.login;
    final isGoingToRegister = state.matchedLocation == RouteNames.register;
    final isSplash = state.matchedLocation == RouteNames.splash;

    // During AuthSessionRestoring (or Initial) -> remain on Splash
    if (authState is AuthInitial || authState is AuthSessionRestoring) {
      return isSplash ? null : RouteNames.splash;
    }

    // AuthUnauthenticated or AuthFailure -> redirect to Login (or allow Register)
    if (authState is AuthUnauthenticated || authState is AuthFailure) {
      if (isGoingToLogin || isGoingToRegister) {
        return null;
      }
      return RouteNames.login;
    }

    // AuthAuthenticated -> redirect to Dashboard (if trying to access login/splash)
    if (authState is AuthAuthenticated) {
      if (isGoingToLogin || isSplash) {
        return RouteNames.dashboard;
      }
      return null;
    }

    // AuthLoading -> user is probably already on Login screen, stay there
    return null;
  }
}
