import type { Room, Booking } from './types';
import { minutesToLabel } from './timeUtils';

export { minutesToLabel };

export const ROOMS: Room[] = [
  { id: 'A101', name: 'Lecture Hall A', building: 'Science Block', capacity: 120, blocked: false },
  { id: 'B202', name: 'Seminar Room B', building: 'Humanities Wing', capacity: 30, blocked: false },
  { id: 'C303', name: 'Computer Lab C', building: 'Tech Center', capacity: 40, blocked: true },
  { id: 'D404', name: 'Study Lounge D', building: 'Library', capacity: 16, blocked: false },
  { id: 'E505', name: 'Auditorium E', building: 'Main Hall', capacity: 300, blocked: false },
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 1, room: 'A101', start: 540, end: 600, bookedBy: 'Dr. Chen' },
  { id: 2, room: 'A101', start: 780, end: 840, bookedBy: 'Prof. Lee' },
  { id: 3, room: 'B202', start: 600, end: 660, bookedBy: 'Ms. Patel' },
  { id: 4, room: 'D404', start: 720, end: 780, bookedBy: 'Student Council' },
  { id: 5, room: 'E505', start: 900, end: 960, bookedBy: 'Admissions Office' },
];
