class DashboardStats {
  final int totalFiles;
  final int totalFolders;
  final int totalShares;
  final int pendingApprovals;
  final int recentUploads;
  final int storageUsedBytes;
  final List<FileTypeCount> filesByType;

  DashboardStats({
    required this.totalFiles,
    required this.totalFolders,
    required this.totalShares,
    required this.pendingApprovals,
    required this.recentUploads,
    required this.storageUsedBytes,
    required this.filesByType,
  });

  factory DashboardStats.fromJson(Map<String, dynamic> j) => DashboardStats(
        totalFiles: j['totalFiles'] as int? ?? 0,
        totalFolders: j['totalFolders'] as int? ?? 0,
        totalShares: j['totalShares'] as int? ?? 0,
        pendingApprovals: j['pendingApprovals'] as int? ?? 0,
        recentUploads: j['recentUploads'] as int? ?? 0,
        storageUsedBytes: j['storageUsedBytes'] as int? ?? 0,
        filesByType: (j['filesByType'] as List<dynamic>? ?? [])
            .map((e) => FileTypeCount.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class FileTypeCount {
  final String type;
  final int count;
  FileTypeCount({required this.type, required this.count});
  factory FileTypeCount.fromJson(Map<String, dynamic> j) =>
      FileTypeCount(type: j['type'] as String, count: j['count'] as int);
}

class FileItem {
  final String id;
  final String name;
  final String fileType;
  final String mimeType;
  final int size;
  final String? folderId;
  final String? folderName;
  final String status;
  final List<String> tags;
  final String uploadedBy;
  final String? description;
  final int version;
  final String? downloadUrl;
  final int sharesCount;
  final DateTime createdAt;
  final DateTime updatedAt;

  FileItem({
    required this.id,
    required this.name,
    required this.fileType,
    required this.mimeType,
    required this.size,
    this.folderId,
    this.folderName,
    required this.status,
    required this.tags,
    required this.uploadedBy,
    this.description,
    required this.version,
    this.downloadUrl,
    required this.sharesCount,
    required this.createdAt,
    required this.updatedAt,
  });

  factory FileItem.fromJson(Map<String, dynamic> j) => FileItem(
        id: j['id'] as String,
        name: j['name'] as String,
        fileType: j['fileType'] as String,
        mimeType: j['mimeType'] as String,
        size: j['size'] as int,
        folderId: j['folderId'] as String?,
        folderName: j['folderName'] as String?,
        status: j['status'] as String,
        tags: (j['tags'] as List<dynamic>).map((e) => e as String).toList(),
        uploadedBy: j['uploadedBy'] as String,
        description: j['description'] as String?,
        version: j['version'] as int,
        downloadUrl: j['downloadUrl'] as String?,
        sharesCount: j['sharesCount'] as int,
        createdAt: DateTime.parse(j['createdAt'] as String),
        updatedAt: DateTime.parse(j['updatedAt'] as String),
      );
}

class Folder {
  final String id;
  final String name;
  final String? parentId;
  final String? parentName;
  final int fileCount;
  final int subfolderCount;
  final DateTime createdAt;
  final DateTime updatedAt;

  Folder({
    required this.id,
    required this.name,
    this.parentId,
    this.parentName,
    required this.fileCount,
    required this.subfolderCount,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Folder.fromJson(Map<String, dynamic> j) => Folder(
        id: j['id'] as String,
        name: j['name'] as String,
        parentId: j['parentId'] as String?,
        parentName: j['parentName'] as String?,
        fileCount: j['fileCount'] as int,
        subfolderCount: j['subfolderCount'] as int,
        createdAt: DateTime.parse(j['createdAt'] as String),
        updatedAt: DateTime.parse(j['updatedAt'] as String),
      );
}

class Approver {
  final String userId;
  final String name;
  final String status;
  final DateTime? respondedAt;
  final String? comment;

  Approver({
    required this.userId,
    required this.name,
    required this.status,
    this.respondedAt,
    this.comment,
  });

  factory Approver.fromJson(Map<String, dynamic> j) => Approver(
        userId: j['userId'] as String,
        name: j['name'] as String,
        status: j['status'] as String,
        respondedAt: j['respondedAt'] != null
            ? DateTime.parse(j['respondedAt'] as String)
            : null,
        comment: j['comment'] as String?,
      );
}

class ApprovalRequest {
  final String id;
  final String fileId;
  final String fileName;
  final String title;
  final String? description;
  final String requestedBy;
  final String requestedByName;
  final List<Approver> approvers;
  final String status;
  final DateTime? dueDate;
  final String? comments;
  final DateTime createdAt;
  final DateTime updatedAt;

  ApprovalRequest({
    required this.id,
    required this.fileId,
    required this.fileName,
    required this.title,
    this.description,
    required this.requestedBy,
    required this.requestedByName,
    required this.approvers,
    required this.status,
    this.dueDate,
    this.comments,
    required this.createdAt,
    required this.updatedAt,
  });

  factory ApprovalRequest.fromJson(Map<String, dynamic> j) => ApprovalRequest(
        id: j['id'] as String,
        fileId: j['fileId'] as String,
        fileName: j['fileName'] as String,
        title: j['title'] as String,
        description: j['description'] as String?,
        requestedBy: j['requestedBy'] as String,
        requestedByName: j['requestedByName'] as String,
        approvers: (j['approvers'] as List<dynamic>)
            .map((e) => Approver.fromJson(e as Map<String, dynamic>))
            .toList(),
        status: j['status'] as String,
        dueDate: j['dueDate'] != null
            ? DateTime.parse(j['dueDate'] as String)
            : null,
        comments: j['comments'] as String?,
        createdAt: DateTime.parse(j['createdAt'] as String),
        updatedAt: DateTime.parse(j['updatedAt'] as String),
      );
}

class ActivityEntry {
  final String id;
  final String? fileId;
  final String? fileName;
  final String? folderId;
  final String? folderName;
  final String action;
  final String performedBy;
  final String performedByName;
  final DateTime createdAt;

  ActivityEntry({
    required this.id,
    this.fileId,
    this.fileName,
    this.folderId,
    this.folderName,
    required this.action,
    required this.performedBy,
    required this.performedByName,
    required this.createdAt,
  });

  factory ActivityEntry.fromJson(Map<String, dynamic> j) => ActivityEntry(
        id: j['id'] as String,
        fileId: j['fileId'] as String?,
        fileName: j['fileName'] as String?,
        folderId: j['folderId'] as String?,
        folderName: j['folderName'] as String?,
        action: j['action'] as String,
        performedBy: j['performedBy'] as String,
        performedByName: j['performedByName'] as String,
        createdAt: DateTime.parse(j['createdAt'] as String),
      );
}

class SearchResults {
  final List<FileItem> files;
  final List<Folder> folders;
  final int total;

  SearchResults({
    required this.files,
    required this.folders,
    required this.total,
  });

  factory SearchResults.fromJson(Map<String, dynamic> j) => SearchResults(
        files: (j['files'] as List<dynamic>)
            .map((e) => FileItem.fromJson(e as Map<String, dynamic>))
            .toList(),
        folders: (j['folders'] as List<dynamic>)
            .map((e) => Folder.fromJson(e as Map<String, dynamic>))
            .toList(),
        total: j['total'] as int,
      );
}
