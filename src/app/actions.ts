'use server';

// ============================================
// SERVER ACTIONS - Bridge between Server & Client
// These functions can be called from Client Components
// ============================================

import { getProjects, getProject } from '@/lib/file-system';
import type { Project } from '@/types';

/**
 * Fetch all projects (for ls command)
 */
export async function fetchProjects(): Promise<Project[]> {
    try {
        return await getProjects();
    } catch (error) {
        console.error('Failed to fetch projects:', error);
        return [];
    }
}

/**
 * Fetch a single project by slug (for cat command)
 */
export async function fetchProject(slug: string): Promise<Project | null> {
    try {
        return await getProject(slug);
    } catch (error) {
        console.error(`Failed to fetch project ${slug}:`, error);
        return null;
    }
}

/**
 * List all available content (projects only)
 * Used by 'ls' command
 */
export async function listContent(): Promise<{
    projects: { slug: string; title: string }[];
}> {
    try {
        const projects = await getProjects();

        return {
            projects: projects.map(p => ({ slug: p.slug, title: p.title }))
        };
    } catch (error) {
        console.error('Failed to list content:', error);
        return { projects: [] };
    }
}

/**
 * Get content by path (for cat command)
 * Supports: projects/<slug>
 */
export async function getContentByPath(path: string): Promise<{
    type: 'project' | 'error';
    data?: Project;
    error?: string;
}> {
    const parts = path.split('/').filter(Boolean);

    if (parts.length !== 2) {
        return {
            type: 'error',
            error: `Invalid path: ${path}. Use: projects/<name>`
        };
    }

    const [category, slug] = parts;

    if (category === 'projects') {
        const project = await getProject(slug);
        if (!project) {
            return { type: 'error', error: `Project not found: ${slug}` };
        }
        return { type: 'project', data: project };
    }

    return {
        type: 'error',
        error: `Unknown category: ${category}. Use: projects/`
    };
}
