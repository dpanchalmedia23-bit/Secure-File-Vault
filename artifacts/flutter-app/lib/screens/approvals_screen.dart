import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class ApprovalsScreen extends StatefulWidget {
  const ApprovalsScreen({super.key});

  @override
  State<ApprovalsScreen> createState() => _ApprovalsScreenState();
}

class _ApprovalsScreenState extends State<ApprovalsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<ApprovalRequest> _pending = [];
  List<ApprovalRequest> _completed = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _load();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final results = await Future.wait([
        ApiService.getApprovals(status: 'pending'),
        ApiService.getApprovals(),
      ]);
      final pending = results[0] as List<ApprovalRequest>;
      final all = results[1] as List<ApprovalRequest>;
      setState(() {
        _pending = pending;
        _completed =
            all.where((a) => a.status != 'pending').toList();
        _loading = false;
      });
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
              padding: const EdgeInsets.fromLTRB(20, 24, 20, 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Approvals',
                      style: TextStyle(
                          color: kText, fontSize: 28, fontWeight: FontWeight.w700)),
                  if (_pending.isNotEmpty)
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: kWarning.withOpacity(0.15),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '${_pending.length} pending',
                        style: const TextStyle(
                            color: kWarning,
                            fontSize: 12,
                            fontWeight: FontWeight.w600),
                      ),
                    ),
                ],
              ),
            ),
            Container(
              margin: const EdgeInsets.symmetric(horizontal: 20),
              decoration: BoxDecoration(
                color: kCard,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: kBorder),
              ),
              child: TabBar(
                controller: _tabController,
                indicator: BoxDecoration(
                  color: kPrimary,
                  borderRadius: BorderRadius.circular(8),
                ),
                indicatorPadding: const EdgeInsets.all(4),
                dividerColor: Colors.transparent,
                labelColor: Colors.white,
                unselectedLabelColor: kTextSecondary,
                labelStyle: const TextStyle(
                    fontSize: 13, fontWeight: FontWeight.w600),
                tabs: [
                  Tab(text: 'Pending (${_loading ? "…" : "${_pending.length}"})'),
                  Tab(text: 'Completed (${_loading ? "…" : "${_completed.length}"})'),
                ],
              ),
            ),
            const SizedBox(height: 16),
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
                                  style:
                                      const TextStyle(color: kTextSecondary)),
                              const SizedBox(height: 16),
                              TextButton(
                                  onPressed: _load,
                                  child: const Text('Retry')),
                            ],
                          ),
                        )
                      : TabBarView(
                          controller: _tabController,
                          children: [
                            _ApprovalList(
                                approvals: _pending, onRefresh: _load),
                            _ApprovalList(
                                approvals: _completed, onRefresh: _load),
                          ],
                        ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ApprovalList extends StatelessWidget {
  final List<ApprovalRequest> approvals;
  final Future<void> Function() onRefresh;

  const _ApprovalList({required this.approvals, required this.onRefresh});

  @override
  Widget build(BuildContext context) {
    if (approvals.isEmpty) {
      return const Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.check_circle_outline, color: kTextSecondary, size: 48),
            SizedBox(height: 12),
            Text('No approvals here',
                style: TextStyle(color: kTextSecondary, fontSize: 15)),
          ],
        ),
      );
    }

    return RefreshIndicator(
      color: kPrimary,
      backgroundColor: kCard,
      onRefresh: onRefresh,
      child: ListView.separated(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
        itemCount: approvals.length,
        separatorBuilder: (_, __) => const SizedBox(height: 8),
        itemBuilder: (context, i) => _ApprovalCard(approval: approvals[i]),
      ),
    );
  }
}

class _ApprovalCard extends StatelessWidget {
  final ApprovalRequest approval;

  const _ApprovalCard({required this.approval});

  Color _statusColor(String status) {
    switch (status) {
      case 'approved': return kSuccess;
      case 'rejected': return kError;
      case 'cancelled': return kTextSecondary;
      default: return kWarning;
    }
  }

  String _statusLabel(String status) {
    switch (status) {
      case 'pending': return 'Pending';
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  }

  IconData _statusIcon(String status) {
    switch (status) {
      case 'approved': return Icons.check_circle;
      case 'rejected': return Icons.cancel;
      case 'cancelled': return Icons.block;
      default: return Icons.schedule;
    }
  }

  String _timeAgo(DateTime dt) {
    final diff = DateTime.now().difference(dt);
    if (diff.inDays > 0) return '${diff.inDays}d ago';
    if (diff.inHours > 0) return '${diff.inHours}h ago';
    if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
    return 'just now';
  }

  @override
  Widget build(BuildContext context) {
    final color = _statusColor(approval.status);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: kCard,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: kBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(approval.title,
                    style: const TextStyle(
                        color: kText,
                        fontSize: 15,
                        fontWeight: FontWeight.w600)),
              ),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(_statusIcon(approval.status), color: color, size: 12),
                    const SizedBox(width: 4),
                    Text(_statusLabel(approval.status),
                        style: TextStyle(
                            color: color,
                            fontSize: 11,
                            fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Row(
            children: [
              const Icon(Icons.insert_drive_file_outlined,
                  color: kTextSecondary, size: 13),
              const SizedBox(width: 4),
              Expanded(
                child: Text(approval.fileName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                        color: kTextSecondary, fontSize: 12)),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.person_outline, color: kTextSecondary, size: 13),
              const SizedBox(width: 4),
              Text('by ${approval.requestedByName}',
                  style: const TextStyle(
                      color: kTextSecondary, fontSize: 12)),
              const Spacer(),
              Text(_timeAgo(approval.createdAt),
                  style: const TextStyle(
                      color: kTextSecondary, fontSize: 11)),
            ],
          ),
          if (approval.approvers.isNotEmpty) ...[
            const SizedBox(height: 10),
            const Divider(color: kBorder, height: 1),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: approval.approvers.map((a) {
                final aColor = a.status == 'approved'
                    ? kSuccess
                    : a.status == 'rejected'
                        ? kError
                        : kTextSecondary;
                return Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 6,
                      height: 6,
                      decoration: BoxDecoration(
                        color: aColor,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 5),
                    Text(a.name,
                        style: TextStyle(
                            color: aColor,
                            fontSize: 11,
                            fontWeight: FontWeight.w500)),
                  ],
                );
              }).toList(),
            ),
          ],
          if (approval.dueDate != null) ...[
            const SizedBox(height: 8),
            Row(
              children: [
                const Icon(Icons.calendar_today,
                    color: kWarning, size: 12),
                const SizedBox(width: 4),
                Text(
                  'Due ${DateFormat('MMM d, y').format(approval.dueDate!)}',
                  style: const TextStyle(
                      color: kWarning, fontSize: 11, fontWeight: FontWeight.w500),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
