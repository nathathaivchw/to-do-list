import { describe, expect, it } from 'vitest';
import { buildDigest } from './digest.js';

const task = (title: string, dueDate: string | null, checklist: boolean[] = []) => ({
  title,
  dueDate,
  createdAt: '2026-11-01T00:00:00Z',
  checklist: checklist.map((done, i) => ({ id: String(i), text: `step ${i}`, done })),
});

const APP = 'https://todo.example.com';

describe('buildDigest', () => {
  it('lists overdue, today and tomorrow, with days late and checklist progress', () => {
    const text = buildDigest(
      [
        task('ส่งรายงาน Q3', '2026-12-01', [true, true, true, false]),
        task('จ่ายค่าเน็ต', '2026-12-02'),
        task('ประชุมลูกค้า A', '2026-12-03'),
        task('ส่ง draft บทความ', '2026-12-04', [true, false, false]),
        task('next week', '2026-12-10'),
        task('no date', null),
      ],
      '2026-12-03',
      APP,
    );
    expect(text).toBe(
      [
        '☀️ สรุปงานวันพฤหัสบดีที่ 3 ธ.ค.',
        '',
        '🔴 เลยกำหนด (2)',
        '• ส่งรายงาน Q3 (เลย 2 วัน) 3/4',
        '• จ่ายค่าเน็ต (เลย 1 วัน)',
        '',
        '🟡 วันนี้ (1)',
        '• ประชุมลูกค้า A',
        '',
        '🔵 พรุ่งนี้ (1)',
        '• ส่ง draft บทความ 1/3',
        '',
        `เปิดแอป → ${APP}`,
      ].join('\n'),
    );
  });

  it('sends a heartbeat message on a free day so silence means breakage', () => {
    expect(buildDigest([task('later', '2026-12-20')], '2026-12-03', APP)).toBe(
      ['☀️ สรุปงานวันพฤหัสบดีที่ 3 ธ.ค.', '', 'วันนี้ว่าง ✨', '', `เปิดแอป → ${APP}`].join('\n'),
    );
  });
});
