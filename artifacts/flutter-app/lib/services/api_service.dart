import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/models.dart';

class ApiException implements Exception {
  final int statusCode;
  final String message;
  ApiException(this.statusCode, this.message);
  @override
  String toString() => 'ApiException($statusCode): $message';
}

class ApiService {
  static const String _base = '/api';

  static Future<dynamic> _get(String path,
      [Map<String, String>? params]) async {
    var uri = Uri.parse('$_base$path');
    if (params != null && params.isNotEmpty) {
      uri = uri.replace(queryParameters: params);
    }
    final res = await http.get(uri);
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return jsonDecode(res.body);
    }
    throw ApiException(res.statusCode, res.body);
  }

  static Future<DashboardStats> getDashboardStats() async {
    final data = await _get('/dashboard/stats');
    return DashboardStats.fromJson(data as Map<String, dynamic>);
  }

  static Future<List<ActivityEntry>> getActivity({int limit = 20}) async {
    final data = await _get('/activity', {'limit': '$limit'});
    final list = (data as Map<String, dynamic>)['activity'] as List<dynamic>;
    return list
        .map((e) => ActivityEntry.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  static Future<List<FileItem>> getFiles({
    String? search,
    String? folderId,
    String? status,
    int limit = 50,
  }) async {
    final params = <String, String>{'limit': '$limit'};
    if (search != null && search.isNotEmpty) params['search'] = search;
    if (folderId != null) params['folderId'] = folderId;
    if (status != null) params['status'] = status;
    final data = await _get('/files', params);
    final list = (data as Map<String, dynamic>)['files'] as List<dynamic>;
    return list
        .map((e) => FileItem.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  static Future<List<Folder>> getFolders({String? parentId}) async {
    final params = <String, String>{};
    if (parentId != null) params['parentId'] = parentId;
    final data = await _get('/folders', params.isEmpty ? null : params);
    final list = (data as Map<String, dynamic>)['folders'] as List<dynamic>;
    return list
        .map((e) => Folder.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  static Future<List<ApprovalRequest>> getApprovals({String? status}) async {
    final params = <String, String>{};
    if (status != null) params['status'] = status;
    final data = await _get('/approvals', params.isEmpty ? null : params);
    final list =
        (data as Map<String, dynamic>)['approvals'] as List<dynamic>;
    return list
        .map((e) => ApprovalRequest.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  static Future<SearchResults> search(String query,
      {String type = 'all'}) async {
    final data = await _get('/search', {'q': query, 'type': type});
    return SearchResults.fromJson(data as Map<String, dynamic>);
  }
}
