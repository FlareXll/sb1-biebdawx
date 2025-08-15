import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDistance(miles: number): string {
  if (miles < 1000) {
    return `${miles} mi`;
  }
  return `${(miles / 1000).toFixed(1)}k mi`;
}

export function formatDuration(duration: string): string {
  // Parse PostgreSQL interval format (HH:MM:SS)
  const parts = duration.split(':');
  if (parts.length !== 3) return duration;
  
  const hours = parseInt(parts[0]);
  const minutes = parseInt(parts[1]);
  
  if (hours === 0) {
    return `${minutes}m`;
  }
  
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}