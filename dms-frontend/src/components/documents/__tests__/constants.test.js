import { describe, it, expect } from 'vitest';
import { nextRev, countDescendants, filesUnderFolder, fileMatchesSearch, folderLocation } from '../constants';

describe('nextRev', () => {
  it('returns A for empty/null input', () => {
    expect(nextRev('')).toBe('A');
    expect(nextRev(null)).toBe('A');
    expect(nextRev(undefined)).toBe('A');
  });

  it('increments single letters', () => {
    expect(nextRev('A')).toBe('B');
    expect(nextRev('C')).toBe('D');
    expect(nextRev('Z')).toBe('['); // edge case — past Z
  });

  it('handles lowercase by uppercasing', () => {
    expect(nextRev('a')).toBe('B');
  });

  it('returns multi-char strings as-is', () => {
    expect(nextRev('01')).toBe('01');
    expect(nextRev('P1')).toBe('P1');
  });
});

describe('countDescendants', () => {
  it('returns 0 for leaf node', () => {
    expect(countDescendants({ name: 'Leaf' })).toBe(0);
    expect(countDescendants({ name: 'Leaf', children: [] })).toBe(0);
  });

  it('counts direct children', () => {
    expect(countDescendants({
      name: 'Root',
      children: [
        { name: 'A', children: [] },
        { name: 'B', children: [] },
      ],
    })).toBe(2);
  });

  it('counts nested children recursively', () => {
    expect(countDescendants({
      name: 'Root',
      children: [
        { name: 'A', children: [
          { name: 'A1', children: [] },
          { name: 'A2', children: [] },
        ]},
        { name: 'B', children: [] },
      ],
    })).toBe(4); // A, A1, A2, B
  });
});

describe('filesUnderFolder', () => {
  const drawings = [
    { id: 1, folderPath: 'Root',               path: '/f/a.pdf' },
    { id: 2, folderPath: 'Root/Arch',          path: '/f/b.pdf' },
    { id: 3, folderPath: 'Root/Arch/Level 2',  path: '/f/c.pdf' },
    { id: 4, folderPath: 'Root/Architecture',  path: '/f/d.pdf' }, // sibling sharing a name prefix
    { id: 5, folderPath: 'Root/Arch',          path: null },       // no uploaded file
  ];

  it('includes the folder itself and every subfolder below it', () => {
    expect(filesUnderFolder(drawings, 'Root/Arch').map(d => d.id)).toEqual([2, 3]);
  });

  it('does not match sibling folders that only share a name prefix', () => {
    expect(filesUnderFolder(drawings, 'Root/Arch').map(d => d.id)).not.toContain(4);
  });

  it('returns everything with a file when given the root', () => {
    expect(filesUnderFolder(drawings, 'Root').map(d => d.id)).toEqual([1, 2, 3, 4]);
  });
});

describe('fileMatchesSearch', () => {
  const d = { number: 'UP-A-101', title: 'Ground Floor Plan', rev: 'C', status: 'S3', path: '/uploads/x/GF_Layout_v2.dwg' };

  it('matches the uploaded file name, case-insensitively', () => {
    expect(fileMatchesSearch(d, 'gf_layout')).toBe(true);
  });

  it('matches number, title, rev and status', () => {
    expect(fileMatchesSearch(d, 'a-101')).toBe(true);
    expect(fileMatchesSearch(d, 'ground')).toBe(true);
    expect(fileMatchesSearch(d, 'c')).toBe(true);
    expect(fileMatchesSearch(d, 's3')).toBe(true);
  });

  it('returns false when nothing matches', () => {
    expect(fileMatchesSearch(d, 'roof')).toBe(false);
  });
});

describe('folderLocation', () => {
  it('returns null for a file directly in the current folder', () => {
    expect(folderLocation('Root/Arch', 'Root/Arch')).toBeNull();
  });

  it('returns the path below the current folder, joined with " / "', () => {
    expect(folderLocation('Root/Arch/Level 2/Slabs', 'Root/Arch')).toBe('Level 2 / Slabs');
  });
});
