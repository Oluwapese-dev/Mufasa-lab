import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:sqflite_common_ffi_web/sqflite_ffi_web.dart';
import 'ffi_stub.dart' if (dart.library.io) 'ffi_desktop.dart';
import '../models/product.dart';

class LocalDatabaseService {
  static final LocalDatabaseService _instance = LocalDatabaseService._internal();
  factory LocalDatabaseService() => _instance;
  LocalDatabaseService._internal();

  Database? _db;

  Future<Database> get database async {
    if (_db != null) return _db!;
    _db = await _initDb();
    return _db!;
  }

  Future<Database> _initDb() async {
    if (kIsWeb) {
      databaseFactory = databaseFactoryFfiWeb;
    } else if (defaultTargetPlatform == TargetPlatform.windows || 
               defaultTargetPlatform == TargetPlatform.linux || 
               defaultTargetPlatform == TargetPlatform.macOS) {
      sqfliteFfiInit();
      databaseFactory = databaseFactoryFfi;
    }

    String path;
    if (kIsWeb) {
      path = 'mufasa_offline.db';
    } else {
      final dbPath = await getDatabasesPath();
      path = join(dbPath, 'mufasa_offline.db');
    }

    return await openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE products (
            id TEXT PRIMARY KEY,
            sku TEXT,
            name TEXT,
            description TEXT,
            category TEXT,
            cost_price REAL,
            sale_price REAL,
            stock_quantity INTEGER,
            is_active INTEGER,
            type TEXT,
            content_quantity INTEGER,
            image_url TEXT
          )
        ''');

        await db.execute('''
          CREATE TABLE offline_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action_type TEXT,
            payload TEXT,
            status TEXT DEFAULT 'pending',
            created_at TEXT
          )
        ''');
      },
    );
  }

  // --- Products Cache ---

  Future<void> cacheProducts(List<Product> products) async {
    final db = await database;
    Batch batch = db.batch();
    for (var product in products) {
      batch.insert(
        'products',
        {
          'id': product.id,
          'sku': product.sku,
          'name': product.name,
          'description': product.description,
          'category': product.category,
          'cost_price': product.costPrice,
          'sale_price': product.salePrice,
          'stock_quantity': product.stockQuantity,
          'is_active': (product.isActive ?? true) ? 1 : 0,
          'type': product.type,
          'content_quantity': product.contentQuantity,
          'image_url': product.imageUrl,
        },
        conflictAlgorithm: ConflictAlgorithm.replace,
      );
    }
    await batch.commit(noResult: true);
  }

  Future<List<Product>> getCachedProducts() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('products', orderBy: 'name');
    
    return List.generate(maps.length, (i) {
      return Product(
        id: maps[i]['id'],
        sku: maps[i]['sku'],
        name: maps[i]['name'],
        description: maps[i]['description'],
        category: maps[i]['category'],
        costPrice: maps[i]['cost_price'],
        salePrice: maps[i]['sale_price'],
        stockQuantity: maps[i]['stock_quantity'],
        isActive: maps[i]['is_active'] == 1,
        type: maps[i]['type'],
        contentQuantity: maps[i]['content_quantity'],
        imageUrl: maps[i]['image_url'],
      );
    });
  }

  Future<void> updateCachedProductStock(String id, int newStock) async {
    final db = await database;
    await db.update(
      'products',
      {'stock_quantity': newStock},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // --- Offline Queue ---

  Future<void> queueAction(String actionType, Map<String, dynamic> payload) async {
    final db = await database;
    await db.insert(
      'offline_queue',
      {
        'action_type': actionType,
        'payload': jsonEncode(payload),
        'status': 'pending',
        'created_at': DateTime.now().toIso8601String(),
      },
    );
  }

  Future<List<Map<String, dynamic>>> getPendingActions() async {
    final db = await database;
    return await db.query(
      'offline_queue',
      where: 'status = ?',
      whereArgs: ['pending'],
      orderBy: 'created_at ASC',
    );
  }

  Future<void> markActionCompleted(int id) async {
    final db = await database;
    await db.delete(
      'offline_queue',
      where: 'id = ?',
      whereArgs: [id],
    );
  }
  
  Future<void> markActionFailed(int id) async {
    final db = await database;
    await db.update(
      'offline_queue',
      {'status': 'failed'},
      where: 'id = ?',
      whereArgs: [id],
    );
  }
}
