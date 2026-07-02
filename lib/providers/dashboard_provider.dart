import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:final_project/core/exceptions/app_exceptions.dart';
import 'package:final_project/models/entities/dashboard_summary.dart';
import 'package:final_project/repositories/dashboard_repository.dart';
import 'dart:async';
import 'package:dio/dio.dart';

sealed class DashboardState {}
class DashboardInitial extends DashboardState {}
class DashboardLoading extends DashboardState {}
class DashboardLoaded extends DashboardState {
  final DashboardSummary summary;
  DashboardLoaded(this.summary);
}
class DashboardFailure extends DashboardState {
  final AppException error;
  DashboardFailure(this.error);
}

final dashboardRepositoryProvider = Provider<DashboardRepository>((ref) {
  return DashboardRepository();
});

final dashboardProvider = NotifierProvider<DashboardNotifier, DashboardState>(() {
  return DashboardNotifier();
});

class DashboardNotifier extends Notifier<DashboardState> {
  late DashboardRepository _repository;

  @override
  DashboardState build() {
    _repository = ref.watch(dashboardRepositoryProvider);
    Future.microtask(() => loadSummary());
    return DashboardInitial();
  }

  Future<void> loadSummary() async {
    state = DashboardLoading();
    try {
      final summary = await _repository.getSummary();
      state = DashboardLoaded(summary);
    } catch (e) {
      if (e is AppException) {
        state = DashboardFailure(e);
      } else if (e is DioException && e.error is AppException) {
        state = DashboardFailure(e.error as AppException);
      } else {
        state = DashboardFailure(UnknownException(e.toString()));
      }
    }
  }

  Future<void> refreshSummary() async {
    try {
      final summary = await _repository.getSummary();
      state = DashboardLoaded(summary);
    } catch (e) {
      if (e is AppException) {
        state = DashboardFailure(e);
      } else if (e is DioException && e.error is AppException) {
        state = DashboardFailure(e.error as AppException);
      } else {
        state = DashboardFailure(UnknownException(e.toString()));
      }
    }
  }
}
