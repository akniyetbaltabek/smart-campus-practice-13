
import type { Decision } from './types';

/**
 * MOCK adapter — no real external API calls.
 * Produces deterministic, student-friendly explanations derived solely from
 * the structured input. The deterministic `checkAvailability()` function
 * remains the only source of truth for booking status.
 */

const MAX_EXPLANATION_LENGTH = 240;
const MAX_ROOM_LABEL_LENGTH = 80;
const MAX_SENTENCES = 2;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const REASON_CODES = [
  'available',
  'too_long',
  'blocked',
  'overlaps',
  'invalid_interval',
  'past_time',
  'unknown',
] as const;

export type ReasonCode = (typeof REASON_CODES)[number];

export interface ExplanationInput {
  roomLabel: string;
  startLabel: string;
  endLabel: string;
  isAvailable: boolean;
  reasonCode: string;
}

export interface ExplanationResult {
  explanation: string;
}

export type PromptTemplate = 'student_friendly' | 'concise' | 'formal';

export interface PromptVariant {
  id: PromptTemplate;
  label: string;
  instructions: string;
}

/**
 * Three alternative prompt templates for Practice #11.
 * No real LLM was tested — the mock adapter uses these as internal templates.
 */
export const PROMPT_TEMPLATES: PromptVariant[] = [
  {
    id: 'student_friendly',
    label: 'Student-friendly',
    instructions:
      'Explain the result in plain, encouraging language a student would understand. Keep it to one or two short sentences.',
  },
  {
    id: 'concise',
    label: 'Concise',
    instructions:
      'State only the essential fact in a single sentence. No filler words.',
  },
  {
    id: 'formal',
    label: 'Formal',
    instructions:
      'Use a polite, administrative tone. One or two sentences, no contractions.',
  },
];

export const PREFERRED_TEMPLATE: PromptTemplate = 'student_friendly';

/**
 * Preferred template rationale:
 * "student_friendly" is preferred because the app's primary audience is
 * students checking campus room availability, and its tone matches
 * the existing user interface.
 */

const REASON_STRING_TO_CODE: Record<string, ReasonCode> = {
  'Interval must satisfy 0 ≤ start < end ≤ 1440 minutes.':
    'invalid_interval',
  'Bookings cannot exceed 120 minutes.': 'too_long',
  'This room is currently blocked and unavailable for booking.': 'blocked',
  'The requested interval overlaps with an existing booking.': 'overlaps',
};

/**
 * Derive a stable reason code from an existing Decision.
 * This function does not change the deterministic result.
 */
export function deriveReasonCode(decision: Decision): ReasonCode {
  if (decision.status === 'available') {
    return 'available';
  }

  for (const reason of decision.reasons) {
    if (reason.startsWith('Start time must be after the current time')) {
      return 'past_time';
    }

    const code = REASON_STRING_TO_CODE[reason];

    if (code) {
      return code;
    }
  }

  // Unknown reasons must never be represented as a fabricated overlap.
  return 'unknown';
}

function countSentences(text: string): number {
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return 0;
  }

  return trimmed
    .split(/[.!?]+/)
    .filter((sentence) => sentence.trim().length > 0).length;
}

/**
 * Validate structured input strictly.
 * Throws on invalid values.
 */
function validateInput(input: ExplanationInput): void {
  if (!input || typeof input !== 'object') {
    throw new Error('Input must be an object.');
  }

  if (
    typeof input.roomLabel !== 'string' ||
    input.roomLabel.trim().length === 0
  ) {
    throw new Error('roomLabel must be a non-empty string.');
  }

  if (input.roomLabel.length > MAX_ROOM_LABEL_LENGTH) {
    throw new Error('roomLabel must not exceed 80 characters.');
  }

  if (
    typeof input.startLabel !== 'string' ||
    !TIME_PATTERN.test(input.startLabel)
  ) {
    throw new Error('startLabel must be in HH:MM format.');
  }

  if (
    typeof input.endLabel !== 'string' ||
    !TIME_PATTERN.test(input.endLabel)
  ) {
    throw new Error('endLabel must be in HH:MM format.');
  }

  if (typeof input.isAvailable !== 'boolean') {
    throw new Error('isAvailable must be a boolean.');
  }

  if (
    typeof input.reasonCode !== 'string' ||
    input.reasonCode.length === 0
  ) {
    throw new Error('reasonCode must be a non-empty string.');
  }

  if (!REASON_CODES.includes(input.reasonCode as ReasonCode)) {
    throw new Error(`Unsupported reasonCode: ${input.reasonCode}`);
  }

  // Prevent contradictory availability/reason-code combinations.
  if (input.isAvailable && input.reasonCode !== 'available') {
    throw new Error(
      'Inconsistent input: isAvailable is true but reasonCode is not "available".',
    );
  }

  if (!input.isAvailable && input.reasonCode === 'available') {
    throw new Error(
      'Inconsistent input: isAvailable is false but reasonCode is "available".',
    );
  }
}

/**
 * Validate adapter output:
 * - non-empty string
 * - maximum 240 characters
 * - maximum two sentences
 */
export function validateExplanation(text: string): boolean {
  if (typeof text !== 'string') {
    return false;
  }

  if (text.trim().length === 0) {
    return false;
  }

  if (text.length > MAX_EXPLANATION_LENGTH) {
    return false;
  }

  if (countSentences(text) > MAX_SENTENCES) {
    return false;
  }

  return true;
}

interface MockAdapter {
  generate(input: ExplanationInput, template: PromptTemplate): string;
}

/**
 * Deterministic mock adapter.
 * No HTTP requests, API keys, or external LLM connections.
 */
function createMockAdapter(opts?: { fail?: boolean }): MockAdapter {
  const shouldFail = opts?.fail ?? false;

  return {
    generate(input: ExplanationInput, template: PromptTemplate): string {
      if (shouldFail) {
        throw new Error('Simulated adapter failure.');
      }

      const slot = `${input.startLabel} to ${input.endLabel}`;

      if (input.isAvailable) {
        switch (template) {
          case 'concise':
            return `${input.roomLabel} is free from ${slot}.`;

          case 'formal':
            return `${input.roomLabel} is available during the requested period of ${slot}. No conflicts were detected.`;

          default:
            return `${input.roomLabel} looks free from ${slot}. This is an availability check, not a booking confirmation.`;
        }
      }

      const reasonText: Record<
        Exclude<ReasonCode, 'available'>,
        string
      > = {
        too_long: 'the requested duration exceeds the 120-minute limit',
        blocked: 'the room is currently blocked',
        overlaps: 'the time overlaps an existing booking',
        invalid_interval: 'the start and end times do not form a valid interval',
        past_time: 'the start time is in the past',
        unknown: 'the availability check reported a restriction',
      };

      const reason =
        reasonText[input.reasonCode as Exclude<ReasonCode, 'available'>];

      switch (template) {
        case 'concise':
          return `${input.roomLabel} is unavailable because ${reason}.`;

        case 'formal':
          return `The requested slot in ${input.roomLabel} cannot be accommodated as ${reason}. Please select an alternative time.`;

        default:
          return `${input.roomLabel} is not available for ${slot} because ${reason}. Try a different time slot.`;
      }
    },
  };
}

export interface ExplainOptions {
  template?: PromptTemplate;
  fail?: boolean;
  timeoutMs?: number;
}

const FALLBACK: ExplanationResult = {
  explanation:
    'Availability could not be explained right now. Please refer to the result above.',
};

/**
 * Wraps the mock adapter with validation and a safe fallback.
 * Handles adapter exceptions, simulated failures, and simulated timeouts.
 *
 * Note: timeoutMs is a simulation-only mechanism.
 * A future real asynchronous adapter will require an actual timeout
 * or cancellation mechanism.
 */
export function explainAvailabilityWithFallback(
  input: ExplanationInput,
  options?: ExplainOptions,
): ExplanationResult {
  try {
    validateInput(input);
  } catch {
    return { ...FALLBACK };
  }

  const template = options?.template ?? PREFERRED_TEMPLATE;
  const adapter = createMockAdapter({ fail: options?.fail });
  const timeoutMs = options?.timeoutMs ?? 0;

  try {
    if (timeoutMs > 0) {
      // Simulate a timeout in mock mode.
      return { ...FALLBACK };
    }

    const result = adapter.generate(input, template);

    if (!validateExplanation(result)) {
      return { ...FALLBACK };
    }

    return { explanation: result };
  } catch {
    return { ...FALLBACK };
  }
}

/**
 * Raw adapter call.
 * Throws on invalid input or adapter failure.
 * Exposed for tests.
 */
export function explainAvailability(
  input: ExplanationInput,
  options?: ExplainOptions,
): ExplanationResult {
  validateInput(input);

  const template = options?.template ?? PREFERRED_TEMPLATE;
  const adapter = createMockAdapter({ fail: options?.fail });

  const result = adapter.generate(input, template);

  if (!validateExplanation(result)) {
    throw new Error('Adapter produced an invalid explanation.');
  }

  return { explanation: result };
}
