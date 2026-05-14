import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class FoldersScreen extends StatefulWidget {
  const FoldersScreen({super.key});

  @override
  State<FoldersScreen> createState() => _FoldersScreenState();
}

class _FoldersScreenState extends State<FoldersScreen> {
  List<Folder> _folders = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final folders = await ApiService.getFolders();
      setState(() { _folders = folders; _loading = false; });
    } catch (e) {
      setState(() { _error = e.toString(); _loading = false; });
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
              padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Folders',
                      style: TextStyle(
                          color: kText, fontSize: 28, fontWeight: FontWeight.w700)),
                  Text('${_folders.length} folders',
                      style: const TextStyle(color: kTextSecondary, fontSize: 13)),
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
                      : _folders.isEmpty
                          ? const Center(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(Icons.folder_open,
                                      color: kTextSecondary, size: 48),
                                  SizedBox(height: 12),
                                  Text('No folders yet',
                                      style: TextStyle(
                                          color: kTextSecondary, fontSize: 15)),
                                ],
                              ),
                            )
                          : RefreshIndicator(
                              color: kPrimary,
                              backgroundColor: kCard,
                              onRefresh: _load,
                              child: ListView.separated(
                                padding:
                                    const EdgeInsets.fromLTRB(20, 0, 20, 24),
                                itemCount: _folders.length,
                                separatorBuilder: (_, __) =>
                                    const SizedBox(height: 8),
                                itemBuilder: (context, i) {
                                  final folder = _folders[i];
                                  return _FolderTile(folder: folder);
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

class _FolderTile extends StatelessWidget {
  final Folder folder;

  const _FolderTile({required this.folder});

  @override
  Widget build(BuildContext context) {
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
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: kInfo.withOpacity(0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(Icons.folder, color: kInfo, size: 26),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(folder.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                        color: kText,
                        fontSize: 15,
                        fontWeight: FontWeight.w600)),
                const SizedBox(height: 4),
                Row(
                  children: [
                    const Icon(Icons.folder_outlined,
                        color: kTextSecondary, size: 13),
                    const SizedBox(width: 4),
                    Text('${folder.subfolderCount} folders',
                        style: const TextStyle(
                            color: kTextSecondary, fontSize: 12)),
                    const SizedBox(width: 12),
                    const Icon(Icons.insert_drive_file_outlined,
                        color: kTextSecondary, size: 13),
                    const SizedBox(width: 4),
                    Text('${folder.fileCount} files',
                        style: const TextStyle(
                            color: kTextSecondary, fontSize: 12)),
                  ],
                ),
                if (folder.parentName != null) ...[
                  const SizedBox(height: 2),
                  Text('in ${folder.parentName}',
                      style: const TextStyle(
                          color: kTextSecondary, fontSize: 11)),
                ],
              ],
            ),
          ),
          const Icon(Icons.chevron_right, color: kTextSecondary, size: 20),
        ],
      ),
    );
  }
}
