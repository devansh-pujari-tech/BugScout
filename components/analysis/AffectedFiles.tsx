'use client';

import React, { useState } from 'react';
import { Card, CardHeader } from '../common/Card';
import { AffectedFile } from '@/types/analysis';
import { FileCode, ChevronRight } from 'lucide-react';
import { getImpactColor } from '@/lib/utils';
import { AffectedFileDrawer } from './AffectedFileDrawer';

interface AffectedFilesProps {
  files: AffectedFile[];
}

export const AffectedFiles: React.FC<AffectedFilesProps> = ({ files }) => {
  const [selectedFile, setSelectedFile] = useState<AffectedFile | null>(null);

  if (!files || files.length === 0) return null;

  return (
    <>
      <Card className="mb-6">
        <CardHeader
          title="Affected Codebase Files"
          subtitle="Modules requiring modification or regression coverage"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border text-text-muted text-[10px] uppercase">
                <th className="pb-3 font-semibold">File Path</th>
                <th className="pb-3 font-semibold">Impact</th>
                <th className="pb-3 font-semibold">Reason</th>
                <th className="pb-3 font-semibold text-right">Confidence</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {files.map((file) => (
                <tr
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className="hover:bg-card-hover cursor-pointer transition-colors group"
                >
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-accent-lime flex-shrink-0" />
                      <span className="text-text-primary font-bold group-hover:text-accent-lime transition-colors">
                        {file.path}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-2">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${getImpactColor(file.impact)}`}>
                      {file.impact}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-text-secondary font-sans max-w-xs truncate">
                    {file.reason}
                  </td>
                  <td className="py-3.5 px-2 text-right font-bold text-text-primary">
                    {file.confidence}%
                  </td>
                  <td className="py-3.5 pl-2 text-right text-text-muted group-hover:text-accent-lime">
                    <ChevronRight className="w-4 h-4 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AffectedFileDrawer
        file={selectedFile}
        onClose={() => setSelectedFile(null)}
      />
    </>
  );
};
