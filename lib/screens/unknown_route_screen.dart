import 'package:flutter/material.dart';

class UnknownRouteScreen extends StatelessWidget {
  const UnknownRouteScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('UnknownRouteScreen')),
      body: const Center(
        child: Text('UnknownRouteScreen'),
      ),
    );
  }
}
