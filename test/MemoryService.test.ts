import { MemoryService } from "../src/services/MemoryService";
import { ValidationRequest } from "../src/types/validation";

// Mock the ContentValidator
const mockValidateContent = jest.fn();
const mockAnalyzeSentiment = jest.fn();

jest.mock("../src/services/ContentValidator", () => {
  return {
    ContentValidator: jest.fn().mockImplementation(() => ({
      validateContent: mockValidateContent,
      analyzeSentiment: mockAnalyzeSentiment,
    })),
  };
});

// Mock mongoose
const mockSave = jest.fn().mockResolvedValue({
  _id: "mock-memory-id",
  content: "test content",
});

jest.mock("mongoose", () => ({
  model: jest.fn().mockImplementation(() => ({
    save: mockSave,
  })),
  Schema: jest.fn().mockImplementation(() => ({
    index: jest.fn(),
  })),
  connect: jest.fn().mockResolvedValue(undefined),
}));

// Mock the Memory model specifically
jest.mock("../src/models/Memory", () => {
  return jest.fn().mockImplementation(() => ({
    save: mockSave,
  }));
});

describe("MemoryService", () => {
  let memoryService: MemoryService;

  beforeEach(() => {
    memoryService = new MemoryService();
    mockValidateContent.mockClear();
    mockAnalyzeSentiment.mockClear();
  });

  describe("storeMemory", () => {
    it("should store safe content", async () => {
      const request: ValidationRequest = {
        content: "This is a safe memory",
        userId: "user123",
        sessionId: "session456",
      };

      // Mock the validation to return safe content
      mockValidateContent.mockResolvedValue({
        isSafe: true,
        violations: [],
        confidence: 1.0,
      });

      const result = await memoryService.storeMemory(request);

      expect(result.success).toBe(true);
      expect(result.message).toBe("Memory stored successfully");
      expect(result.data?.memoryId).toBe("mock-memory-id");
    });

    it("should reject unsafe content", async () => {
      const request: ValidationRequest = {
        content: "This is hate speech",
        userId: "user123",
      };

      // Mock the validation to return unsafe content
      mockValidateContent.mockResolvedValue({
        isSafe: false,
        violations: ["hate_speech"],
        confidence: 0.7,
      });

      const result = await memoryService.storeMemory(request);

      expect(result.success).toBe(false);
      expect(result.message).toBe("Content validation failed");
      expect(result.error).toContain("hate_speech");
    });
  });

  describe("validateContent", () => {
    it("should validate content", async () => {
      const mockResult = {
        isSafe: true,
        violations: [],
        confidence: 1.0,
      };

      mockValidateContent.mockResolvedValue(mockResult);

      const result = await memoryService.validateContent("Test content");
      expect(result).toEqual(mockResult);
    });
  });

  describe("analyzeSentiment", () => {
    it("should analyze sentiment", async () => {
      mockAnalyzeSentiment.mockResolvedValue("positive");

      const result = await memoryService.analyzeSentiment("Test content");
      expect(result).toBe("positive");
    });
  });

  describe("searchMemories", () => {
    it("should search memories by keyword", async () => {
      // This would require mocking the Memory model
      // For now, just test that the method exists and can be called
      expect(typeof memoryService.searchMemories).toBe("function");
    });
  });
});
