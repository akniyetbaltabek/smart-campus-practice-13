import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import { ROOMS, INITIAL_BOOKINGS } from './data';
import type { Booking, Room } from './types';

const openRoom: Room = ROOMS.find((r) => !r.blocked) ?? ROOMS[0];
const blockedRoom: Room = ROOMS.find((r) => r.blocked) ?? ROOMS[0];

const bookingsFor = (roomId: string): Booking[] =>
  INITIAL_BOOKINGS.filter((b) => b.room === roomId);

describe('AC1: interval validity', () => {
  it('rejects start >= end', () => {
    const result = checkAvailability(openRoom, 600, 600, 540, bookingsFor(openRoom.id));
    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reasons).toContain('Interval must satisfy 0 ≤ start < end ≤ 1440 minutes.');
    }
  });

  it('rejects a start time in the past (start <= currentTime)', () => {
    const result = checkAvailability(openRoom, 500, 560, 540, bookingsFor(openRoom.id));
    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reasons.some((r) => r.startsWith('Start time must be after the current time'))).toBe(true);
    }
  });
});

describe('AC2: duration limit', () => {
  it('rejects a 121-minute booking', () => {
    const result = checkAvailability(openRoom, 1200, 1321, 540, bookingsFor(openRoom.id));
    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reasons).toContain('Bookings cannot exceed 120 minutes.');
    }
  });

  it('allows a 120-minute booking on a free slot', () => {
    const result = checkAvailability(openRoom, 1200, 1320, 540, bookingsFor(openRoom.id));
    expect(result.status).toBe('available');
  });
});

describe('AC3: blocked rooms', () => {
  it('rejects any booking for a blocked room', () => {
    const result = checkAvailability(blockedRoom, 1200, 1260, 540, bookingsFor(blockedRoom.id));
    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reasons).toContain('This room is currently blocked and unavailable for booking.');
    }
  });
});

describe('AC4: overlap handling', () => {
  it('rejects an overlapping booking', () => {
    const existing = bookingsFor(openRoom.id);
    const first = existing[0];
    const result = checkAvailability(openRoom, first.start + 10, first.end + 10, 540, existing);
    expect(result.status).toBe('unavailable');
    if (result.status === 'unavailable') {
      expect(result.reasons).toContain('The requested interval overlaps with an existing booking.');
    }
  });

  it('allows a booking that touches an existing booking at its start endpoint', () => {
    const existing = bookingsFor(openRoom.id);
    const first = existing[0];
    const result = checkAvailability(openRoom, first.start - 60, first.start, first.start - 120, existing);
    expect(result.status).toBe('available');
  });

  it('allows a booking that touches an existing booking at its end endpoint', () => {
    const existing = bookingsFor(openRoom.id);
    const first = existing[0];
    const result = checkAvailability(openRoom, first.end, first.end + 60, 540, existing);
    expect(result.status).toBe('available');
  });
});

describe('AC5: fixture immutability', () => {
  it('does not mutate INITIAL_BOOKINGS fixtures', () => {
    const snapshot = JSON.parse(JSON.stringify(INITIAL_BOOKINGS)) as Booking[];
    const first = bookingsFor(openRoom.id)[0];
    checkAvailability(openRoom, first.end, first.end + 60, 540, INITIAL_BOOKINGS);
    expect(INITIAL_BOOKINGS).toEqual(snapshot);
  });

  it('does not mutate a passed-in bookings array or its elements', () => {
    const local: Booking[] = [{ id: 99, room: openRoom.id, start: 600, end: 660, bookedBy: 'Test' }];
    const snapshot = JSON.parse(JSON.stringify(local)) as Booking[];
    checkAvailability(openRoom, 660, 720, 540, local);
    expect(local).toEqual(snapshot);
  });
});
