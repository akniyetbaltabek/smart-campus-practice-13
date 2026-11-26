import type { Booking, Room, Decision } from './types';
/**
 * Core availability logic implementing acceptance criteria AC1–AC5.
 * Pure function: does not mutate any booking data.
 */
export function checkAvailability(
  room: Room,
  start: number,
  end: number,
  currentTime: number,
  bookings: Booking[],
): Decision {
  const reasons: string[] = [];

  // AC1: valid interval — 0 ≤ start < end ≤ 1440, and start after current time
  if (start < 0 || end > 1440 || start >= end) {
    reasons.push('Interval must satisfy 0 ≤ start < end ≤ 1440 minutes.');
  } else {
    if (start <= currentTime) {
      reasons.push(`Start time must be after the current time (${currentTime} min).`);
    }
  }

  // AC2: reject bookings longer than 120 minutes
  if (end - start > 120) {
    reasons.push('Bookings cannot exceed 120 minutes.');
  }

  // AC3: reject when the room is blocked
  if (room.blocked) {
    reasons.push('This room is currently blocked and unavailable for booking.');
  }

  // AC4: reject overlapping intervals (touching endpoints allowed)
  const overlaps = bookings.filter(
    (b) => b.room === room.id && start < b.end && end > b.start,
  );
  if (overlaps.length > 0) {
    reasons.push('The requested interval overlaps with an existing booking.');
  }

  return reasons.length === 0
    ? { status: 'available' }
    : { status: 'unavailable', reasons };
}
