import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _controller = TextEditingController();
  SearchResults? _results;
  bool _loading = false;
  String? _error;
  String _type = 'all';

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _search(String query) async {
    if (query.isEmpty) {
      setState(() { _results = null; _error = null; });
      return;
    }
    setState(() { _loading = true; _error = null; });
    try {
      final results = await ApiService.search(query, type: _type);
      setState(() { _results = results; _loading = false; });
    } catch (e) {
      setState(() { _error = e.toString(); _loading = false; });
    }
  }

  IconData _fileIcon(String fileType) {
    switch (fileType.toLowerCase()) {
      case 'pdf': return Icons.picture_as_pdf;
      case 'doc':
      case 'docx': return Icons.description;
      case 'xls':
      case 'xlsx': return Icons.table_chart;
      case 'jpg':
      case 'jpeg':
      case 'png': return Icons.image;
      default: return Icons.insert_drive_file;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: kBackground,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Padding(
              padding: EdgeInsets.fromLTRB(20, 24, 20, 16),
              child: Text('Search',
                  style: TextStyle(
                      color: kText, fontSize: 28, fontWeight: FontWeight.w700)),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: TextField(
                controller: _controller,
                style: const TextStyle(color: kText),
                autofocus: false,
                decoration: InputDecoration(
                  hintText: 'Search files and folders…',
                  prefixIcon:
                      const Icon(Icons.search, color: kTextSecondary, size: 20),
                  suffixIcon: _controller.text.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close,
                              color: kTextSecondary, size: 18),
                          onPressed: () {
                            _controller.clear();
                            setState(() { _results = null; _error = null; });
                          },
                        )
                      : null,
                ),
                onChanged: (v) {
                  setState(() {});
                  if (v.length >= 2) _search(v);
                  if (v.isEmpty) setState(() { _results = null; });
                },
                onSubmitted: _search,
              ),
            ),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: Row(
                children: [
                  _TypeChip(label: 'All', value: 'all', current: _type,
                      onTap: () { setState(() => _type = 'all'); _search(_controller.text); }),
                  const SizedBox(width: 8),
                  _TypeChip(label: 'Files', value: 'files', current: _type,
                      onTap: () { setState(() => _type = 'files'); _search(_controller.text); }),
                  const SizedBox(width: 8),
                  _TypeChip(label: 'Folders', value: 'folders', current: _type,
                      onTap: () { setState(() => _type = 'folders'); _search(_controller.text); }),
                ],
              ),
            ),
            Expanded(
              child: _loading
                  ? const Center(
                      child: CircularProgressIndicator(color: kPrimary))
                  : _error != null
                      ? Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.error_outline,
                                  color: kError, size: 40),
                              const SizedBox(height: 12),
                              Text(_error!,
                                  style: const TextStyle(
                                      color: kTextSecondary)),
                            ],
                          ),
                        )
                      : _results == null
                          ? Center(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Container(
                                    width: 72,
                                    height: 72,
                                    decoration: BoxDecoration(
                                      color: kCard,
                                      shape: BoxShape.circle,
                                      border: Border.all(color: kBorder),
                                    ),
                                    child: const Icon(Icons.search,
                                        color: kTextSecondary, size: 32),
                                  ),
                                  const SizedBox(height: 16),
                                  const Text('Search across all files & folders',
                                      style: TextStyle(
                                          color: kTextSecondary, fontSize: 14)),
                                ],
                              ),
                            )
                          : _buildResults(),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildResults() {
    final r = _results!;
    if (r.total == 0) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.search_off, color: kTextSecondary, size: 48),
            const SizedBox(height: 12),
            Text('No results for "${_controller.text}"',
                style: const TextStyle(color: kTextSecondary, fontSize: 15)),
          ],
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
      children: [
        Text('${r.total} results',
            style: const TextStyle(
                color: kTextSecondary, fontSize: 13, fontWeight: FontWeight.w500)),
        const SizedBox(height: 12),
        if (r.folders.isNotEmpty) ...[
          const Text('Folders',
              style: TextStyle(
                  color: kText, fontSize: 15, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          ...r.folders.map((folder) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: kCard,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: kBorder),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: kInfo.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(Icons.folder, color: kInfo, size: 22),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(folder.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                    color: kText,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600)),
                            Text(
                                '${folder.fileCount} files · ${folder.subfolderCount} folders',
                                style: const TextStyle(
                                    color: kTextSecondary, fontSize: 12)),
                          ],
                        ),
                      ),
                      const Icon(Icons.chevron_right,
                          color: kTextSecondary, size: 18),
                    ],
                  ),
                ),
              )),
          const SizedBox(height: 8),
        ],
        if (r.files.isNotEmpty) ...[
          const Text('Files',
              style: TextStyle(
                  color: kText, fontSize: 15, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          ...r.files.map((f) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: kCard,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: kBorder),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: kPrimary.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(_fileIcon(f.fileType),
                            color: kPrimary, size: 20),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(f.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                    color: kText,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600)),
                            Text(
                                '${f.fileType.toUpperCase()} · by ${f.uploadedBy}',
                                style: const TextStyle(
                                    color: kTextSecondary, fontSize: 12)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              )),
        ],
      ],
    );
  }
}

class _TypeChip extends StatelessWidget {
  final String label;
  final String value;
  final String current;
  final VoidCallback onTap;

  const _TypeChip({
    required this.label,
    required this.value,
    required this.current,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final selected = value == current;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          color: selected ? kPrimary : kCard,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: selected ? kPrimary : kBorder),
        ),
        child: Text(label,
            style: TextStyle(
              color: selected ? Colors.white : kTextSecondary,
              fontSize: 13,
              fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
            )),
      ),
    );
  }
}
