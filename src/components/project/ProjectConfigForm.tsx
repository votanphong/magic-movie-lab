import React from 'react';
import { ProjectConfig } from '@/services/projectService';

interface ProjectConfigFormProps {
    config: ProjectConfig;
    onChange: (config: ProjectConfig) => void;
}

const PLATFORMS = [
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'threads', label: 'Threads' },
    { value: 'x', label: 'X (Twitter)' },
];

export const ProjectConfigForm: React.FC<ProjectConfigFormProps> = ({ config, onChange }) => {
    const updateField = (field: keyof ProjectConfig, value: any) => {
        onChange({ ...config, [field]: value });
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target Platform
                </label>
                <select
                    value={config.targetPlatform || ''}
                    onChange={(e) => updateField('targetPlatform', e.target.value || undefined)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    <option value="">Select Platform (Optional)</option>
                    {PLATFORMS.map(platform => (
                        <option key={platform.value} value={platform.value}>
                            {platform.label}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target Duration (seconds)
                </label>
                <input
                    type="number"
                    min="1"
                    placeholder="e.g., 60 for 1 minute"
                    value={config.targetDuration || ''}
                    onChange={(e) => updateField('targetDuration', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Emotional Goal
                </label>
                <input
                    type="text"
                    placeholder="e.g., inspiring, humorous, dramatic, educational"
                    value={config.emotionalGoal || ''}
                    onChange={(e) => updateField('emotionalGoal', e.target.value || undefined)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Non-Negotiables
                </label>
                <textarea
                    placeholder="List requirements that must be met (one per line)"
                    value={config.nonNegotiables || ''}
                    onChange={(e) => updateField('nonNegotiables', e.target.value || undefined)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>
        </div>
    );
};
