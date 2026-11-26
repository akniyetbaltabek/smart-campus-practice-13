import { describe, it, expect } from 'vitest';
import {
  explainAvailability,
  explainAvailabilityWithFallback,
  deriveReasonCode,
  validateExplanation,
  PROMPT_TEMPLATES,
  PREFERRED_TEMPLATE,
} from './explainAvailability';
import type { ExplanationInput } from './explainAvailability';
import type { Decision } from './types';

const validAvailable: ExplanationInput = {
  roomLabel: 'Lecture Hall A',
  startLabel: '10:00',
  endLabel: '11:00',
  isAvailable: true,
  reasonCode: 'available',
};

const validUnavailable: ExplanationInput = {
  roomLabel: 'Lecture Hall A',
  startLabel: '10:00',
  endLabel: '12:30',
  isAvailable: false,
  reasonCode: 'too_long',
};

describe('explainAvailability — valid inputs', () => {
  it('produces an explanation for an available decision', () => {
    const result = explainAvailability(validAvailable);
    expect(result.explanation.length).toBeGreaterThan(0);
    expect(result.explanation.length).toBeLessThanOrEqual(240);
    const sentences = result.explanation
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 0).length;
    expect(sentences).toBeLessThanOrEqual(2);
    expect(result.explanation.toLowerCase()).toContain('free');
  });

  it('produces an explanation for an unavailable decision', () => {
    const result = explainAvailability(validUnavailable);
    expect(result.explanation.length).toBeGreaterThan(0);
    expect(result.explanation.length).toBeLessThanOrEqual(240);
    expect(result.explanation.toLowerCase()).toContain('not available');
  });

  it('does not contradict the deterministic result', () => {
    const avail = explainAvailability(validAvailable);
    expect(avail.explanation.toLowerCase()).not.toContain('not available');
    const unavail = explainAvailability(validUnavailable);
    expect(unavail.explanation.toLowerCase()).not.toContain('free from');
  });
});

describe('explainAvailability — invalid input', () => {
  it('rejects empty roomLabel', () => {
    expect(() =>
      explainAvailability({ ...validAvailable, roomLabel: '' }),
    ).toThrow();
  });

  it('rejects malformed time strings', () => {
    expect(() =>
      explainAvailability({ ...validAvailable, startLabel: '25:00' }),
    ).toThrow();
    expect(() =>
      explainAvailability({ ...validAvailable, endLabel: '9:00' }),
    ).toThrow();
  });

  it('rejects unsupported reason codes', () => {
    expect(() =>
      explainAvailability({ ...validAvailable, reasonCode: 'fake_reason' }),
    ).toThrow();
  });

  it('rejects inconsistent availability/reasonCode (available true, non-available code)', () => {
    expect(() =>
      explainAvailability({
        ...validAvailable,
        isAvailable: true,
        reasonCode: 'overlaps',
      }),
    ).toThrow();
  });

  it('rejects inconsistent availability/reasonCode (available false, "available" code)', () => {
    expect(() =>
      explainAvailability({
        ...validUnavailable,
        isAvailable: false,
        reasonCode: 'available',
      }),
    ).toThrow();
  });

  it('rejects overly long room labels (> 80 chars)', () => {
    expect(() =>
      explainAvailability({
        ...validAvailable,
        roomLabel: 'A'.repeat(81),
      }),
    ).toThrow();
  });
});

describe('validateExplanation — output validation', () => {
  it('rejects empty strings', () => {
    expect(validateExplanation('')).toBe(false);
    expect(validateExplanation('   ')).toBe(false);
  });

  it('rejects overly long explanations (> 240 chars)', () => {
    expect(validateExplanation('A'.repeat(241))).toBe(false);
  });

  it('rejects explanations with more than 2 sentences', () => {
    expect(validateExplanation('One. Two. Three.')).toBe(false);
  });

  it('accepts valid 1-2 sentence explanations within length', () => {
    expect(validateExplanation('The room is free.')).toBe(true);
    expect(
      validateExplanation('The room is free. You can book it now.'),
    ).toBe(true);
  });

  it('rejects non-string input', () => {
    expect(validateExplanation(null as unknown as string)).toBe(false);
    expect(validateExplanation(undefined as unknown as string)).toBe(false);
  });
});

describe('explainAvailabilityWithFallback — adapter failure', () => {
  it('returns a safe fallback on simulated adapter failure', () => {
    const result = explainAvailabilityWithFallback(validAvailable, {
      fail: true,
    });
    expect(result.explanation).toContain('could not be explained');
  });

  it('never throws on adapter failure', () => {
    expect(() =>
      explainAvailabilityWithFallback(validUnavailable, { fail: true }),
    ).not.toThrow();
  });

  it('returns fallback on simulated timeout', () => {
    const result = explainAvailabilityWithFallback(validAvailable, {
      timeoutMs: 100,
    });
    expect(result.explanation).toContain('could not be explained');
  });

  it('returns fallback on invalid input instead of throwing', () => {
    const result = explainAvailabilityWithFallback({
      ...validAvailable,
      roomLabel: '',
    });
    expect(result.explanation).toContain('could not be explained');
  });
});

describe('deriveReasonCode', () => {
  it('returns "available" for an available decision', () => {
    const decision: Decision = { status: 'available' };
    expect(deriveReasonCode(decision)).toBe('available');
  });

  it('maps the blocked reason string to "blocked"', () => {
    const decision: Decision = {
      status: 'unavailable',
      reasons: ['This room is currently blocked and unavailable for booking.'],
    };
    expect(deriveReasonCode(decision)).toBe('blocked');
  });

  it('maps the overlap reason string to "overlaps"', () => {
    const decision: Decision = {
      status: 'unavailable',
      reasons: ['The requested interval overlaps with an existing booking.'],
    };
    expect(deriveReasonCode(decision)).toBe('overlaps');
  });

  it('maps the past-time reason prefix to "past_time"', () => {
    const decision: Decision = {
      status: 'unavailable',
      reasons: ['Start time must be after the current time (540 min).'],
    };
    expect(deriveReasonCode(decision)).toBe('past_time');
  });
});

describe('Prompt templates (Practice #11)', () => {
  it('exposes exactly three template variants', () => {
    expect(PROMPT_TEMPLATES).toHaveLength(3);
    const ids = PROMPT_TEMPLATES.map((t) => t.id);
    expect(ids).toContain('student_friendly');
    expect(ids).toContain('concise');
    expect(ids).toContain('formal');
  });

  it('prefers the student_friendly template', () => {
    expect(PREFERRED_TEMPLATE).toBe('student_friendly');
  });

  it('produces different text for different templates on the same input', () => {
    const student = explainAvailability(validAvailable, {
      template: 'student_friendly',
    });
    const concise = explainAvailability(validAvailable, {
      template: 'concise',
    });
    const formal = explainAvailability(validAvailable, {
      template: 'formal',
    });
    expect(student.explanation).not.toBe(concise.explanation);
    expect(student.explanation).not.toBe(formal.explanation);
    expect(concise.explanation).not.toBe(formal.explanation);
  });

  it('all three templates produce valid output', () => {
    for (const t of PROMPT_TEMPLATES) {
      const result = explainAvailability(validAvailable, { template: t.id });
      expect(validateExplanation(result.explanation)).toBe(true);
    }
  });
});


describe('Practice #11: agentic review regression tests', () => {
  it('F-1: available explanation must not suggest booking creation', () => {
    const result = explainAvailability({
      roomLabel: 'Lecture Hall A',
      startLabel: '12:00',
      endLabel: '13:00',
      isAvailable: true,
      reasonCode: 'available',
    });

    expect(result.explanation.toLowerCase()).not.toContain('book it');
    expect(result.explanation.toLowerCase()).toContain(
      'not a booking confirmation',
    );
  });

  it('F-2: unknown unavailable reasons must not fabricate an overlap', () => {
    const reasonCode = deriveReasonCode({
      status: 'unavailable',
      reasons: ['Room is under maintenance.'],
    });

    expect(reasonCode).toBe('unknown');

    const result = explainAvailability({
      roomLabel: 'Lecture Hall A',
      startLabel: '12:00',
      endLabel: '13:00',
      isAvailable: false,
      reasonCode,
    });

    expect(result.explanation.toLowerCase()).not.toContain('overlap');
    expect(result.explanation.toLowerCase()).toContain('restriction');
  });
});
