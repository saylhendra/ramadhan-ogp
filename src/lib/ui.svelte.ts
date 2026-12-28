import type { GroupKey } from './events.ts';

/** Saringan daftar kegiatan, dipakai bersama oleh kalender lampu dan daftar. */
export const ui = $state<{ group: GroupKey | 'semua' }>({ group: 'semua' });
