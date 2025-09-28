export interface ValidationResult {
  isSafe: boolean;
  violations: string[];
  confidence: number;
}

export interface ValidationRequest {
  content: string;
  userId?: string;
  sessionId?: string;
  metadata?: {
    source?: string;
    tags?: string[];
  };
}

export interface ValidationResponse {
  success: boolean;
  message: string;
  data?: {
    memoryId: string;
    validationResult: ValidationResult;
  };
  error?: string;
}

export enum ViolationType {
  HATE_SPEECH = "hate_speech",
  PROMPT_INJECTION = "prompt_injection",
  ILLEGAL_CONTENT = "illegal_content",
  PROFANITY = "profanity",
  SPAM = "spam",
}
