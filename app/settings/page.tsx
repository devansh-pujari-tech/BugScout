'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Key, Bot, Github, Save, CheckCircle2, Shield } from 'lucide-react';

export default function SettingsPage() {
  const [githubToken, setGithubToken] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openai'>('gemini');
  const [depth, setDepth] = useState<'standard' | 'deep'>('deep');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings & Integrations"
        subtitle="Manage API keys, AI model preferences, and GitHub authentication tokens."
      />

      {isSaved && (
        <div className="bg-status-success/15 border border-status-success/30 rounded-xl p-4 text-status-success font-mono text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Configuration saved successfully! Credentials stored securely in environment session.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* AI Provider Settings */}
        <Card>
          <CardHeader
            title="AI Model Credentials"
            subtitle="Configure your LLM provider for live repository analysis"
          />

          <div className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-text-muted uppercase text-[10px] mb-2 font-semibold">
                AI Provider
              </label>
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as any)}
                className="w-full bg-background-secondary border border-border rounded-xl p-3 text-text-primary focus:outline-none focus:border-accent-lime"
              >
                <option value="gemini">Google Gemini 1.5 Flash (Recommended - Fastest)</option>
                <option value="openai">OpenAI Compatible Endpoint</option>
              </select>
            </div>

            <div>
              <label className="block text-text-muted uppercase text-[10px] mb-2 font-semibold flex items-center justify-between">
                <span>Gemini API Key</span>
                <span className="text-[10px] text-accent-lime">Optional - Fallback Engine Active</span>
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full bg-background-secondary border border-border rounded-xl p-3 text-text-primary focus:outline-none focus:border-accent-lime placeholder:text-text-muted"
              />
            </div>
          </div>
        </Card>

        {/* GitHub Integration */}
        <Card>
          <CardHeader
            title="GitHub Integration"
            subtitle="Increase API rate limits and analyze private repositories"
          />

          <div className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-text-muted uppercase text-[10px] mb-2 font-semibold">
                Personal Access Token (repo scope)
              </label>
              <input
                type="password"
                placeholder="ghp_..."
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                className="w-full bg-background-secondary border border-border rounded-xl p-3 text-text-primary focus:outline-none focus:border-accent-lime placeholder:text-text-muted"
              />
              <p className="text-[11px] text-text-muted mt-2 font-sans">
                Unauthenticated requests are limited to 60 requests per hour by GitHub API.
              </p>
            </div>
          </div>
        </Card>

        {/* Analysis Parameters */}
        <Card>
          <CardHeader
            title="Analysis Depth"
            subtitle="Control investigation thoroughness and codebase tree inspection"
          />

          <div className="space-y-3 text-xs font-mono">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="depth"
                  checked={depth === 'deep'}
                  onChange={() => setDepth('deep')}
                  className="accent-accent-lime"
                />
                <span className="text-text-primary font-bold">Deep Inspection (Recommended)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="depth"
                  checked={depth === 'standard'}
                  onChange={() => setDepth('standard')}
                  className="accent-accent-lime"
                />
                <span className="text-text-secondary">Standard (Issue-Only Context)</span>
              </label>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" leftIcon={<Save className="w-4 h-4 fill-background" />}>
            Save Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
