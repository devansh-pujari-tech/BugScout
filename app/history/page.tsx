'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import { AnalysisSummary, ClassificationType, PriorityLevel } from '@/types/analysis';
import { ClassificationBadge, PriorityBadge } from '@/components/common/Badge';
import { formatDate } from '@/lib/utils';
import { Search, Filter, Trash2, ExternalLink, ShieldCheck, FolderGit2 } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingState } from '@/components/common/LoadingState';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [classificationFilter, setClassificationFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'confidence'>('date');

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const fetchAnalyses = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/analysis');
      if (res.ok) {
        const data = await res.json();
        setAnalyses(data.analyses || []);
      }
    } catch (e) {
      console.error('Error fetching history:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this analysis?')) return;

    try {
      const res = await fetch(`/api/analysis/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setAnalyses(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete analysis:', err);
    }
  };

  const filtered = analyses.filter((item) => {
    const matchesSearch =
      item.issueTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.repositoryFullName.toLowerCase().includes(search.toLowerCase()) ||
      String(item.issueNumber).includes(search);

    const matchesClassification =
      classificationFilter === 'ALL' || item.classification === classificationFilter;

    const matchesPriority =
      priorityFilter === 'ALL' || item.priority === priorityFilter;

    return matchesSearch && matchesClassification && matchesPriority;
  }).sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else {
      return b.overallConfidence - a.overallConfidence;
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analysis History"
        subtitle="Review, filter, and export all previously generated engineering plans."
      />

      {/* Filter and Search Toolbar */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by issue title, repo, or #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-background-secondary border border-border rounded-lg pl-9 pr-4 py-2 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-lime"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs font-mono">
          <div className="flex items-center gap-1.5 text-text-muted">
            <Filter className="w-3.5 h-3.5" />
            <span>Type:</span>
            <select
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value)}
              className="bg-background-secondary border border-border rounded-lg px-2.5 py-1.5 text-text-primary focus:outline-none focus:border-accent-lime"
            >
              <option value="ALL">All Types</option>
              <option value="BUG">Bug</option>
              <option value="PERFORMANCE">Performance</option>
              <option value="FEATURE">Feature</option>
              <option value="ENHANCEMENT">Enhancement</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-text-muted">
            <span>Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-background-secondary border border-border rounded-lg px-2.5 py-1.5 text-text-primary focus:outline-none focus:border-accent-lime"
            >
              <option value="ALL">All Priorities</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-text-muted">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-background-secondary border border-border rounded-lg px-2.5 py-1.5 text-text-primary focus:outline-none focus:border-accent-lime"
            >
              <option value="date">Most Recent</option>
              <option value="confidence">Highest Confidence</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading history list..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No analyses found"
          description="No previous issue analyses match your search criteria."
          actionText="Analyze New Issue"
          onAction={() => window.location.href = '/analyze'}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border bg-background-secondary/60 text-text-muted text-[10px] uppercase">
                <th className="py-3 px-4 font-semibold">Issue & Repository</th>
                <th className="py-3 px-3 font-semibold">Type</th>
                <th className="py-3 px-3 font-semibold">Priority</th>
                <th className="py-3 px-3 font-semibold">Confidence</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-card-hover transition-colors group cursor-pointer"
                  onClick={() => window.location.href = `/analysis/${item.id}`}
                >
                  <td className="py-3.5 px-4 max-w-md">
                    <div className="flex items-center gap-2 mb-1">
                      <FolderGit2 className="w-3.5 h-3.5 text-text-muted flex-shrink-0" />
                      <span className="text-[11px] text-text-muted truncate">{item.repositoryFullName}</span>
                      {item.isDemo && (
                        <span className="text-[9px] bg-accent-lime/20 text-accent-lime px-1.5 py-0.2 rounded">DEMO</span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-text-primary group-hover:text-accent-lime transition-colors truncate">
                      #{item.issueNumber} {item.issueTitle}
                    </h4>
                  </td>

                  <td className="py-3.5 px-3">
                    <ClassificationBadge classification={item.classification} />
                  </td>

                  <td className="py-3.5 px-3">
                    <PriorityBadge priority={item.priority} />
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-bold text-accent-lime flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {item.overallConfidence}%
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-text-muted">
                    {formatDate(item.createdAt)}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-1.5 text-text-muted hover:text-status-bug hover:bg-status-bug/10 rounded-lg transition-colors"
                      title="Delete analysis"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
