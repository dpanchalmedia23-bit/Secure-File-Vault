import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class FilesScreen extends StatefulWidget {
  const FilesScreen({super.key});

  @override
  State<FilesScreen> createState() => _FilesScreenState();
}

class _FilesScreenState extends State<FilesScreen> {
  List<FileItem> _files = [];
  bool _loading = true;
  String? _error;
  String _search = '';
  String? _statusFilter;
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final files = await ApiService.getFiles(
        search: _search.isEmpty ? null : _search,
        status: _statusFilter,
      );
      setState(() { _files = files; _loading = false; });
    } catch (e) {
      setState(() { _error = e.toString(); _loading = false; });
    }
  }

  String _formatSize(int bytes) {
    if (bytes >= 1024 * 1024) return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
    if (bytes >= 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '$bytes B';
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
      case 'png':
      case 'gif': return Icons.image;
      case 'mp4':
      case 'mov': return Icons.videocam;
      case 'mp3':
      case 'wav': return Icons.audiotrack;
      default: return Icons.insert_drive_file;
    }
  }

  Color _statusColor(String status) {
    switch (status) {
      case 'published': return kSuccess;
      case 'pending_approval': return kWarning;
      case 'archived': return kTextSecondary;
      default: return kInfo;
    }
  }

  String _statusLabel(String status) {
    switch (status) {
      case 'pending_approval': return 'Pending';
      case 'published': return 'Published';
      case 'archived': return 'Archived';
      default: return 'Draft';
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
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 24, 20, 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Files',
                      style: TextStyle(
                          color: kText, fontSize: 28, fontWeight: FontWeight.w700)),
                  Text('${_files.length} items',
                      style: const TextStyle(color: kTextSecondary, fontSize: 13)),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: TextField(
                controller: _searchController,
                style: const TextStyle(color: kText),
                decoration: InputDecoration(
                  hintText: 'Search files…',
                  prefixIcon: const Icon(Icons.search, color: kTextSecondary, size: 20),
                  suffixIcon: _search.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close, color: kTextSecondary, size: 18),
                          onPressed: () {
                            _searchController.clear();
                            setState(() => _search = '');
                            _load();
                          },
                        )
                      : null,
                ),
                onChanged: (v) {
                  setState(() => _search = v);
                },
                onSubmitted: (_) => _load(),
              ),
            ),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: Row(
                children: [
                  _FilterChip(
                    label: 'All',
                    selected: _statusFilter == null,
                    onTap: () { setState(() => _statusFilter = null); _load(); },
                  ),
                  const SizedBox(width: 8),
                  _FilterChip(
                    label: 'Draft',
                    selected: _statusFilter == 'draft',
                    onTap: () { setState(() => _statusFilter = 'draft'); _load(); },
                  ),
                  const SizedBox(width: 8),
                  _FilterChip(
                    label: 'Published',
                    selected: _statusFilter == 'published',
                    onTap: () { setState(() => _statusFilter = 'published'); _load(); },
                  ),
                  const SizedBox(width: 8),
                  _FilterChip(
                    label: 'Pending',
                    selected: _statusFilter == 'pending_approval',
                    onTap: () { setState(() => _statusFilter = 'pending_approval'); _load(); },
                  ),
                  const SizedBox(width: 8),
                  _FilterChip(
                    label: 'Archived',
                    selected: _statusFilter == 'archived',
                    onTap: () { setState(() => _statusFilter = 'archived'); _load(); },
                  ),
                ],
              ),
            ),
            Expanded(
              child: _loading
                  ? const Center(child: CircularProgressIndicator(color: kPrimary))
                  : _error != null
                      ? Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.error_outline, color: kError, size: 40),
                              const SizedBox(height: 12),
                              Text(_error!,
                                  style: const TextStyle(color: kTextSecondary)),
                              const SizedBox(height: 16),
                              TextButton(onPressed: _load, child: const Text('Retry')),
                            ],
                          ),
                        )
                      : _files.isEmpty
                          ? Center(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Icon(Icons.insert_drive_file_outlined,
                                      color: kTextSecondary, size: 48),
                                  const SizedBox(height: 12),
                                  Text(
                                    _search.isNotEmpty
                                        ? 'No files match "$_search"'
                                        : 'No files yet',
                                    style: const TextStyle(color: kTextSecondary, fontSize: 15),
                                  ),
                                ],
                              ),
                            )
                          : RefreshIndicator(
                              color: kPrimary,
                              backgroundColor: kCard,
                              onRefresh: _load,
                              child: ListView.separated(
                                padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
                                itemCount: _files.length,
                                separatorBuilder: (_, __) => const SizedBox(height: 8),
                                itemBuilder: (context, i) {
                                  final f = _files[i];
                                  return Container(
                                    padding: const EdgeInsets.all(14),
                                    decoration: BoxDecoration(
                                      color: kCard,
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(color: kBorder),
                                    ),
                                    child: Row(
                                      children: [
                                        Container(
                                          width: 44,
                                          height: 44,
                                          decoration: BoxDecoration(
                                            color: kPrimary.withOpacity(0.12),
                                            borderRadius: BorderRadius.circular(8),
                                          ),
                                          child: Icon(_fileIcon(f.fileType),
                                              color: kPrimary, size: 22),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(f.name,
                                                  maxLines: 1,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: const TextStyle(
                                                      color: kText,
                                                      fontSize: 14,
                                                      fontWeight: FontWeight.w600)),
                                              const SizedBox(height: 3),
                                              Row(
                                                children: [
                                                  Text(
                                                    '${f.fileType.toUpperCase()} • ${_formatSize(f.size)}',
                                                    style: const TextStyle(
                                                        color: kTextSecondary,
                                                        fontSize: 12),
                                                  ),
                                                  if (f.folderName != null) ...[
                                                    const Text(' • ',
                                                        style: TextStyle(
                                                            color: kTextSecondary,
                                                            fontSize: 12)),
                                                    Flexible(
                                                      child: Text(
                                                        f.folderName!,
                                                        maxLines: 1,
                                                        overflow: TextOverflow.ellipsis,
                                                        style: const TextStyle(
                                                            color: kTextSecondary,
                                                            fontSize: 12),
                                                      ),
                                                    ),
                                                  ],
                                                ],
                                              ),
                                            ],
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                              horizontal: 8, vertical: 3),
                                          decoration: BoxDecoration(
                                            color: _statusColor(f.status)
                                                .withOpacity(0.15),
                                            borderRadius: BorderRadius.circular(6),
                                          ),
                                          child: Text(
                                            _statusLabel(f.status),
                                            style: TextStyle(
                                              color: _statusColor(f.status),
                                              fontSize: 11,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                  );
                                },
                              ),
                            ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          color: selected ? kPrimary : kCard,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: selected ? kPrimary : kBorder),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: selected ? Colors.white : kTextSecondary,
            fontSize: 13,
            fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
          ),
        ),
      ),
    );
  }
}
