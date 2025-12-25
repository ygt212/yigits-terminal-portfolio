// ============================================
// VIRTUAL FILE SYSTEM - Content Reading Logic
// Simulates a Unix-like file system for terminal
// ============================================

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { Project, FileSystemEntry } from '@/types';

// Content directory paths (relative to project root)
const CONTENT_DIR = path.join(process.cwd(), 'src', 'content');
const PROJECTS_DIR = path.join(CONTENT_DIR, 'projects');

/**
 * Read all projects from MDX files
 */
export async function getProjects(): Promise<Project[]> {
    return readMDXDirectory<Project>(PROJECTS_DIR, parseProjectFrontmatter);
}

/**
 * Read a single project by slug
 */
export async function getProject(slug: string): Promise<Project | null> {
    const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`);
    return readMDXFile<Project>(filePath, parseProjectFrontmatter);
}

/**
 * Build virtual file system tree for 'ls' and 'cd' commands
 */
export function buildFileSystemTree(): FileSystemEntry {
    const root: FileSystemEntry = {
        name: '~',
        type: 'directory',
        path: '~',
        children: [
            {
                name: 'about.txt',
                type: 'file',
                path: '~/about.txt'
            },
            {
                name: 'skills.json',
                type: 'file',
                path: '~/skills.json'
            },
            {
                name: 'projects',
                type: 'directory',
                path: '~/projects',
                children: [] // Populated dynamically
            },
            {
                name: 'contact.txt',
                type: 'file',
                path: '~/contact.txt'
            }
        ]
    };

    return root;
}

/**
 * Resolve a path relative to current directory
 */
export function resolvePath(currentPath: string, targetPath: string): string {
    if (targetPath.startsWith('~') || targetPath.startsWith('/')) {
        // Absolute path
        return targetPath.startsWith('/') ? `~${targetPath}` : targetPath;
    }

    if (targetPath === '..') {
        // Go up one directory
        const parts = currentPath.split('/').filter(Boolean);
        parts.pop();
        return parts.length === 0 ? '~' : parts.join('/');
    }

    if (targetPath === '.') {
        return currentPath;
    }

    // Relative path
    return `${currentPath}/${targetPath}`.replace(/\/+/g, '/');
}

/**
 * Find a file system entry by path
 */
export function findEntry(root: FileSystemEntry, targetPath: string): FileSystemEntry | null {
    const normalizedPath = targetPath.replace(/^~\/?/, '').replace(/\/+/g, '/');

    if (!normalizedPath || normalizedPath === '') {
        return root;
    }

    const parts = normalizedPath.split('/').filter(Boolean);
    let current: FileSystemEntry | undefined = root;

    for (const part of parts) {
        if (!current || current.type !== 'directory' || !current.children) {
            return null;
        }
        current = current.children.find(child => child.name === part);
    }

    return current || null;
}

// ============================================
// PRIVATE HELPER FUNCTIONS
// ============================================

/**
 * Generic MDX directory reader
 */
async function readMDXDirectory<T>(
    dirPath: string,
    parser: (data: matter.GrayMatterFile<string>, slug: string) => T
): Promise<T[]> {
    try {
        if (!fs.existsSync(dirPath)) {
            return [];
        }

        const files = fs.readdirSync(dirPath).filter(file => file.endsWith('.mdx'));

        return files.map(file => {
            const filePath = path.join(dirPath, file);
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            const parsed = matter(fileContent);
            const slug = file.replace('.mdx', '');
            return parser(parsed, slug);
        });
    } catch (error) {
        console.error(`Error reading directory ${dirPath}:`, error);
        return [];
    }
}

/**
 * Generic MDX file reader
 */
async function readMDXFile<T>(
    filePath: string,
    parser: (data: matter.GrayMatterFile<string>, slug: string) => T
): Promise<T | null> {
    try {
        if (!fs.existsSync(filePath)) {
            return null;
        }

        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const parsed = matter(fileContent);
        const slug = path.basename(filePath).replace('.mdx', '');
        return parser(parsed, slug);
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        return null;
    }
}

/**
 * Parse project frontmatter
 */
function parseProjectFrontmatter(
    parsed: matter.GrayMatterFile<string>,
    slug: string
): Project {
    const { data, content } = parsed;

    return {
        slug,
        title: data.title || slug,
        description: data.description || '',
        technologies: data.technologies || [],
        githubUrl: data.githubUrl,
        liveUrl: data.liveUrl,
        featured: data.featured || false,
        date: data.date || new Date().toISOString(),
        content
    };
}

// ============================================
// STATIC DATA
// Note: User-specific data is now managed in src/config.ts
// This file only handles file system operations
// ============================================
