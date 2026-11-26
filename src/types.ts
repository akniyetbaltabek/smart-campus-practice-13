export interface Booking {
  id: number;
  room: string;
  start: number;
  end: number;
  bookedBy: string;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
}

export type Decision =
  | { status: 'available' }
  | { status: 'unavailable'; reasons: string[] };
