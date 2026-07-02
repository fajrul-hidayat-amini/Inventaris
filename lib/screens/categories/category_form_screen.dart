import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:form_builder_validators/form_builder_validators.dart';
import 'package:final_project/core/widgets/app_text_field.dart';
import 'package:final_project/core/widgets/primary_button.dart';
import 'package:final_project/models/entities/category.dart';
import 'package:final_project/models/request/create_category_request.dart';
import 'package:final_project/models/request/update_category_request.dart';
import 'package:final_project/providers/category_provider.dart';

class CategoryFormScreen extends ConsumerStatefulWidget {
  final Category? category; // If null, Create Mode. If provided, Edit Mode.

  const CategoryFormScreen({super.key, this.category});

  @override
  ConsumerState<CategoryFormScreen> createState() => _CategoryFormScreenState();
}

class _CategoryFormScreenState extends ConsumerState<CategoryFormScreen> {
  final _formKey = GlobalKey<FormState>();
  
  String _name = '';
  String? _description;

  bool _isLoading = false;

  bool get _isEditMode => widget.category != null;

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    _formKey.currentState?.save();

    setState(() {
      _isLoading = true;
    });

    try {
      if (_isEditMode) {
        final request = UpdateCategoryRequest(
          name: _name.trim(),
          description: _description?.trim(),
        );
        await ref.read(categoryProvider.notifier).updateCategory(widget.category!.id, request);
      } else {
        final request = CreateCategoryRequest(
          name: _name.trim(),
          description: _description?.trim(),
        );
        await ref.read(categoryProvider.notifier).createCategory(request);
      }
      
      if (mounted) {
        Navigator.of(context).pop();
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_isEditMode ? 'Edit Category' : 'Create Category'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              AppTextField(
                label: 'Name',
                initialValue: widget.category?.name,
                validator: FormBuilderValidators.compose([
                  FormBuilderValidators.required(errorText: 'Name is required'),
                  FormBuilderValidators.minLength(2, errorText: 'Minimum 2 characters'),
                  FormBuilderValidators.maxLength(100, errorText: 'Maximum 100 characters'),
                ]),
                onSaved: (value) => _name = value ?? '',
              ),
              const SizedBox(height: 16),
              AppTextField(
                label: 'Description',
                initialValue: widget.category?.description,
                validator: FormBuilderValidators.compose([
                  FormBuilderValidators.maxLength(500, errorText: 'Maximum 500 characters'),
                ]),
                onSaved: (value) => _description = value?.isEmpty ?? true ? null : value,
              ),
              const SizedBox(height: 32),
              PrimaryButton(
                label: _isEditMode ? 'UPDATE' : 'CREATE',
                isLoading: _isLoading,
                onPressed: _isLoading ? null : _submit,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
