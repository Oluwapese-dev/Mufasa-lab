import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/product.dart';
import '../providers/inventory_provider.dart';
import '../providers/theme_provider.dart';
import 'glass_container.dart';
import 'package:uuid/uuid.dart';

class ProductManagementModal extends ConsumerStatefulWidget {
  final Product? product;

  const ProductManagementModal({super.key, this.product});

  @override
  ConsumerState<ProductManagementModal> createState() =>
      _ProductManagementModalState();
}

class _ProductManagementModalState
    extends ConsumerState<ProductManagementModal> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _skuController;
  late TextEditingController _salePriceController;
  late TextEditingController _costPriceController;
  late TextEditingController _descriptionController;

  String? _selectedCategory;
  String? _selectedType;

  String? _imageUrl;
  Uint8List? _imageBytes;
  String? _imageFileName;
  bool _isUploading = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(text: widget.product?.name ?? '');
    _skuController = TextEditingController(text: widget.product?.sku ?? '');
    _salePriceController = TextEditingController(
      text: widget.product?.salePrice?.toString() ?? '',
    );
    _costPriceController = TextEditingController(
      text: widget.product?.costPrice?.toString() ?? '',
    );
    _descriptionController = TextEditingController(
      text: widget.product?.description ?? '',
    );

    _selectedCategory = widget.product?.category;
    _selectedType = widget.product?.type;
    _imageUrl = widget.product?.imageUrl;
  }

  @override
  void dispose() {
    _nameController.dispose();
    _skuController.dispose();
    _salePriceController.dispose();
    _costPriceController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final ImagePicker picker = ImagePicker();
    final XFile? image = await picker.pickImage(source: ImageSource.gallery);

    if (image != null) {
      final bytes = await image.readAsBytes();
      setState(() {
        _imageBytes = bytes;
        _imageFileName = image.name;
        // Clear any existing URL since they picked a new file
        _imageUrl = null;
      });
    }
  }

  Future<String?> _uploadImage(String productId) async {
    if (_imageBytes == null || _imageFileName == null) return _imageUrl;

    final client = Supabase.instance.client;
    final fileExt = _imageFileName!.split('.').last;
    final fileName =
        '${productId}_${DateTime.now().millisecondsSinceEpoch}.$fileExt';
    final filePath = 'products/$fileName';

    try {
      await client.storage
          .from('product-images')
          .uploadBinary(
            filePath,
            _imageBytes!,
            fileOptions: FileOptions(contentType: 'image/$fileExt'),
          );

      final publicUrl = client.storage
          .from('product-images')
          .getPublicUrl(filePath);
      return publicUrl;
    } catch (e) {
      debugPrint('Error uploading image: $e');
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Failed to upload image: $e')));
      }
      return null;
    }
  }

  void _submit() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isUploading = true);

      final isNew = widget.product == null;
      final productId = isNew ? const Uuid().v4() : widget.product!.id;

      String? finalImageUrl = _imageUrl;
      if (_imageBytes != null) {
        finalImageUrl = await _uploadImage(productId);
      }

      if (!mounted) return;

      final newProduct = Product(
        id: productId,
        name: _nameController.text.trim(),
        sku:
            _skuController.text.trim().isEmpty
                ? null
                : _skuController.text.trim(),
        salePrice: double.tryParse(_salePriceController.text.trim()),
        costPrice: double.tryParse(_costPriceController.text.trim()),
        category: _selectedCategory,
        type: _selectedType,
        description:
            _descriptionController.text.trim().isEmpty
                ? null
                : _descriptionController.text.trim(),
        imageUrl: finalImageUrl,
        stockQuantity: isNew ? 0 : widget.product!.stockQuantity,
        isActive: widget.product?.isActive ?? true,
      );

      if (isNew) {
        ref.read(warehouseActionsProvider.notifier).createProduct(newProduct);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Product created successfully!'),
            backgroundColor: Colors.green,
          ),
        );
      } else {
        ref.read(warehouseActionsProvider.notifier).updateProduct(newProduct);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Product edited successfully!'),
            backgroundColor: Colors.green,
          ),
        );
      }

      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = ref.watch(themeProvider) == ThemeMode.dark;
    final isNew = widget.product == null;

    final categoriesAsync = ref.watch(categoriesProvider);
    final productTypesAsync = ref.watch(productTypesProvider);

    return Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: const EdgeInsets.all(20),
      child: GlassContainer(
        padding: const EdgeInsets.all(32),
        borderRadius: BorderRadius.circular(32),
        width: 600,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      isNew ? 'Add New Product' : 'Edit Product',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.of(context).pop(),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // Image Upload Area
                Center(
                  child: GestureDetector(
                    onTap: _pickImage,
                    child: Container(
                      height: 120,
                      width: 120,
                      decoration: BoxDecoration(
                        color:
                            isDark
                                ? Colors.white.withOpacity(0.05)
                                : Colors.black.withOpacity(0.02),
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(),
                      ),
                      clipBehavior: Clip.antiAlias,
                      child: _buildImagePreview(isDark),
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                Center(
                  child: TextButton.icon(
                    onPressed: _pickImage,
                    icon: Icon(
                      Icons.upload_file,
                      size: 16,
                      color: Colors.blueAccent,
                    ),
                    label: Text(
                      'Upload Product Image',
                      style: TextStyle(color: Colors.blueAccent),
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                _buildTextField(
                  controller: _nameController,
                  label: 'Product Name',
                  icon: Icons.inventory_2_outlined,
                  isDark: isDark,
                  validator:
                      (v) => v == null || v.isEmpty ? 'Name is required' : null,
                ),
                const SizedBox(height: 16),

                Row(
                  children: [
                    Expanded(
                      child: _buildTextField(
                        controller: _skuController,
                        label: 'SKU (Optional)',
                        icon: Icons.qr_code_2_outlined,
                        isDark: isDark,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: productTypesAsync.when(
                        data: (types) {
                          List<String> typeNames =
                              types.map((t) => t.name).toList();
                          if (_selectedType != null &&
                              !typeNames.contains(_selectedType)) {
                            typeNames.add(_selectedType!);
                          }
                          return _buildDropdown(
                            value: _selectedType,
                            items: typeNames,
                            label: 'Type (Optional)',
                            icon: Icons.merge_type,
                            isDark: isDark,
                            onChanged:
                                (val) => setState(() => _selectedType = val),
                          );
                        },
                        loading:
                            () => const Center(
                              child: CircularProgressIndicator(),
                            ),
                        error: (e, st) => const Text('Error loading types'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                categoriesAsync.when(
                  data: (categories) {
                    List<String> catNames =
                        categories.map((c) => c.name).toList();
                    if (_selectedCategory != null &&
                        !catNames.contains(_selectedCategory)) {
                      catNames.add(_selectedCategory!);
                    }
                    return _buildDropdown(
                      value: _selectedCategory,
                      items: catNames,
                      label: 'Category (Optional)',
                      icon: Icons.category_outlined,
                      isDark: isDark,
                      onChanged:
                          (val) => setState(() => _selectedCategory = val),
                    );
                  },
                  loading:
                      () => const Center(child: CircularProgressIndicator()),
                  error: (e, st) => const Text('Error loading categories'),
                ),
                const SizedBox(height: 16),

                Row(
                  children: [
                    Expanded(
                      child: _buildTextField(
                        controller: _salePriceController,
                        label: 'Sale Price',
                        icon: Icons.attach_money,
                        keyboardType: const TextInputType.numberWithOptions(
                          decimal: true,
                        ),
                        isDark: isDark,
                        validator: (v) {
                          if (v == null || v.isEmpty) return 'Required';
                          if (double.tryParse(v) == null)
                            return 'Invalid number';
                          return null;
                        },
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: _buildTextField(
                        controller: _costPriceController,
                        label: 'Cost Price (Optional)',
                        icon: Icons.money_off,
                        keyboardType: const TextInputType.numberWithOptions(
                          decimal: true,
                        ),
                        isDark: isDark,
                        validator: (v) {
                          if (v != null &&
                              v.isNotEmpty &&
                              double.tryParse(v) == null)
                            return 'Invalid number';
                          return null;
                        },
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                _buildTextField(
                  controller: _descriptionController,
                  label: 'Description (Optional)',
                  icon: Icons.description_outlined,
                  isDark: isDark,
                  maxLines: 3,
                ),

                const SizedBox(height: 32),

                _isUploading
                    ? const Center(child: CircularProgressIndicator())
                    : ref
                        .watch(warehouseActionsProvider)
                        .when(
                          data:
                              (_) => Row(
                                children: [
                                  Expanded(
                                    child: OutlinedButton(
                                      onPressed:
                                          () => Navigator.of(context).pop(),
                                      style: OutlinedButton.styleFrom(
                                        padding: const EdgeInsets.symmetric(
                                          vertical: 16,
                                        ),
                                        shape: RoundedRectangleBorder(
                                          borderRadius: BorderRadius.circular(
                                            16,
                                          ),
                                        ),
                                        side: BorderSide(),
                                        foregroundColor:
                                            isDark
                                                ? Colors.white
                                                : Colors.black87,
                                      ),
                                      child: const Text(
                                        'Cancel',
                                        style: TextStyle(
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: ElevatedButton(
                                      onPressed: _submit,
                                      style: ElevatedButton.styleFrom(
                                        padding: const EdgeInsets.symmetric(
                                          vertical: 16,
                                        ),
                                        backgroundColor: Colors.blueAccent,
                                        foregroundColor: Colors.white,
                                        shape: RoundedRectangleBorder(
                                          borderRadius: BorderRadius.circular(
                                            16,
                                          ),
                                        ),
                                        elevation: 0,
                                      ),
                                      child: Text(
                                        isNew
                                            ? 'Create Product'
                                            : 'Save Changes',
                                        style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                          loading:
                              () => const Center(
                                child: CircularProgressIndicator(),
                              ),
                          error:
                              (e, st) => Center(
                                child: Text(
                                  'Error: $e',
                                  style: const TextStyle(color: Colors.red),
                                ),
                              ),
                        ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildImagePreview(bool isDark) {
    if (_imageBytes != null) {
      return Image.memory(_imageBytes!, fit: BoxFit.cover);
    } else if (_imageUrl != null && _imageUrl!.isNotEmpty) {
      return Image.network(
        _imageUrl!,
        fit: BoxFit.cover,
        errorBuilder:
            (context, error, stackTrace) => Icon(Icons.broken_image, size: 48),
      );
    } else {
      return Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.add_photo_alternate_outlined, size: 40),
          const SizedBox(height: 8),
          Text('No Image', style: TextStyle(fontSize: 12)),
        ],
      );
    }
  }

  Widget _buildDropdown({
    required String? value,
    required List<String> items,
    required String label,
    required IconData icon,
    required bool isDark,
    required void Function(String?) onChanged,
  }) {
    return DropdownButtonFormField<String>(
      value: value,
      dropdownColor: isDark ? const Color(0xFF1E1E1E) : Colors.white,

      decoration: InputDecoration(
        labelText: label,
        labelStyle: TextStyle(),
        prefixIcon: Icon(icon),
        filled: true,
        fillColor:
            isDark
                ? Colors.white.withOpacity(0.05)
                : Colors.black.withOpacity(0.02),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Colors.blueAccent),
        ),
      ),
      items:
          items
              .map((item) => DropdownMenuItem(value: item, child: Text(item)))
              .toList(),
      onChanged: onChanged,
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    required bool isDark,
    TextInputType? keyboardType,
    int maxLines = 1,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      keyboardType: keyboardType,
      maxLines: maxLines,
      validator: validator,

      decoration: InputDecoration(
        labelText: label,
        labelStyle: TextStyle(),
        prefixIcon: maxLines == 1 ? Icon(icon) : null,
        filled: true,
        fillColor:
            isDark
                ? Colors.white.withOpacity(0.05)
                : Colors.black.withOpacity(0.02),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Colors.blueAccent),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Colors.redAccent),
        ),
      ),
    );
  }
}
