import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';

describe('Smart Campus Room Availability Tests', () => {
  it('TEST-01: should allow bookings that touch at endpoints (AC4)', () => {
    const room = {
      id: 'room-1',
      name: 'Test Room',
      building: 'Main',
      capacity: 30,
      blocked: false,
    };
    const currentTime = 540; // 09:00 в минутах
    const bookings = [{ id: 1, room: 'room-1', bookedBy: 'student-1', start: 600, end: 660 }]; // 10:00 - 11:00
    
    // Запрашиваем стык встык: 11:00 - 12:00 (660 - 720 минут)
    const result = checkAvailability(room, 660, 720, currentTime, bookings);
    
    expect(result.status).toBe('available');
  });

  it('TEST-02: should not mutate original bookings array (AC5)', () => {
    const room = { id: 'room-1', name: 'Test Room', building: 'Main', capacity: 30, blocked: false };
    const currentTime = 540;
    const bookings = [{ id: 1, room: 'room-1', bookedBy: 'student-1', start: 600, end: 660 }];
    const bookingsCopy = JSON.parse(JSON.stringify(bookings));
    
    checkAvailability(room, 720, 780, currentTime, bookings);
    
    expect(bookings).toEqual(bookingsCopy);
  });
});