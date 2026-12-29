export const TOOL_GROUPS = [
  { id: 'group-a', label: 'Category A', icon: 'Layers' },
  { id: 'group-b', label: 'Category B', icon: 'Sparkles' },
  { id: 'group-c', label: 'Category C', icon: 'ShieldCheck' },
];

export const TOOLS = [
  {
    id: 'tool-one',
    group: 'group-a',
    shortTitle: 'Tool 1',
    title: 'Sample Tool One',
    description: 'Replace this entry with your first local tool workflow.',
    icon: 'FileText',
    accept: '*/*',
    keywords: 'sample one starter',
  },
  {
    id: 'tool-two',
    group: 'group-a',
    shortTitle: 'Tool 2',
    title: 'Sample Tool Two',
    description: 'Add a second action that shares the same pillar header.',
    icon: 'Wrench',
    accept: '*/*',
    keywords: 'sample two starter',
  },
  {
    id: 'tool-three',
    group: 'group-b',
    shortTitle: 'Tool 3',
    title: 'Sample Tool Three',
    description: 'Use this card for processing or transformation tools.',
    icon: 'Sparkles',
    accept: '*/*',
    keywords: 'sample three transform',
  },
  {
    id: 'tool-four',
    group: 'group-c',
    shortTitle: 'Tool 4',
    title: 'Sample Tool Four',
    description: 'Use this card for inspection, validation, or security.',
    icon: 'ShieldCheck',
    accept: '*/*',
    keywords: 'sample four security',
  },
];

export function getToolById(id) {
  return TOOLS.find((t) => t.id === id) || null;
}
