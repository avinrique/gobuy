export const platformConfig: Record<string, { color: string; bg: string; gradient: string; icon: string }> = {
  Netflix: {
    color: '#E50914',
    bg: 'bg-red-500/10',
    gradient: 'from-red-600 to-red-900',
    icon: '🎬',
  },
  Spotify: {
    color: '#1DB954',
    bg: 'bg-green-500/10',
    gradient: 'from-green-500 to-green-800',
    icon: '🎵',
  },
  'YouTube Premium': {
    color: '#FF0000',
    bg: 'bg-red-500/10',
    gradient: 'from-red-500 to-orange-700',
    icon: '▶️',
  },
  'Amazon Prime': {
    color: '#00A8E1',
    bg: 'bg-cyan-500/10',
    gradient: 'from-cyan-500 to-blue-700',
    icon: '📦',
  },
  'Disney+': {
    color: '#113CCF',
    bg: 'bg-blue-500/10',
    gradient: 'from-blue-500 to-indigo-800',
    icon: '✨',
  },
  'HBO Max': {
    color: '#B535F6',
    bg: 'bg-purple-500/10',
    gradient: 'from-purple-500 to-purple-900',
    icon: '🎭',
  },
  'Apple TV+': {
    color: '#000000',
    bg: 'bg-gray-500/10',
    gradient: 'from-gray-600 to-gray-900',
    icon: '🍎',
  },
};

export function getPlatform(name: string) {
  return platformConfig[name] || {
    color: '#8B5CF6',
    bg: 'bg-violet-500/10',
    gradient: 'from-violet-500 to-violet-900',
    icon: '📺',
  };
}
