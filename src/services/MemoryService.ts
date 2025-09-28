import Memory, { IMemory } from "../models/Memory";
import { ContentValidator } from "./ContentValidator";
import {
  ValidationRequest,
  ValidationResponse,
  ValidationResult,
} from "../types/validation";

export class MemoryService {
  private contentValidator: ContentValidator;

  constructor() {
    this.contentValidator = new ContentValidator();
  }

  /**
   * Validates and stores a memory if it passes validation
   * Rejected content is simply dropped and not recorded
   */
  public async storeMemory(
    request: ValidationRequest,
  ): Promise<ValidationResponse> {
    try {
      // Validate the content using LLM
      const validationResult = await this.contentValidator.validateContent(
        request.content,
      );

      // If content is not safe, simply drop it without recording
      if (!validationResult.isSafe) {
        // Log for monitoring purposes (without storing the content)
        console.log(
          `Content rejected and dropped. Violations: ${validationResult.violations.join(", ")}`,
        );

        return {
          success: false,
          message: "Content validation failed",
          error: `Content contains: ${validationResult.violations.join(", ")}`,
        };
      }

      // Create and save the memory (only safe content gets stored)
      const memory = new Memory({
        content: request.content,
        userId: request.userId,
        sessionId: request.sessionId,
        metadata: {
          ...request.metadata,
          timestamp: new Date(),
        },
        validationResults: validationResult,
      });

      const savedMemory = await memory.save();

      return {
        success: true,
        message: "Memory stored successfully",
        data: {
          memoryId: (savedMemory._id as any).toString(),
          validationResult,
        },
      };
    } catch (error) {
      console.error("Error storing memory:", error);
      return {
        success: false,
        message: "Failed to store memory",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Retrieves memories for a user or session
   */
  public async getMemories(
    userId?: string,
    sessionId?: string,
    limit: number = 50,
  ): Promise<IMemory[]> {
    try {
      const query: any = { "validationResults.isSafe": true };

      if (userId) {
        query.userId = userId;
      }

      if (sessionId) {
        query.sessionId = sessionId;
      }

      return await Memory.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();
    } catch (error) {
      console.error("Error retrieving memories:", error);
      throw new Error("Failed to retrieve memories");
    }
  }

  /**
   * Search memories by keyword (similar to memory-mcp)
   */
  public async searchMemories(
    keyword: string,
    userId?: string,
    sessionId?: string,
    limit: number = 50,
  ): Promise<IMemory[]> {
    try {
      const query: any = {
        "validationResults.isSafe": true,
        $or: [
          { content: { $regex: keyword, $options: "i" } },
          { "metadata.tags": { $regex: keyword, $options: "i" } },
        ],
      };

      if (userId) {
        query.userId = userId;
      }

      if (sessionId) {
        query.sessionId = sessionId;
      }

      return await Memory.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();
    } catch (error) {
      console.error("Error searching memories:", error);
      throw new Error("Failed to search memories");
    }
  }

  /**
   * Validates content without storing it
   */
  public async validateContent(content: string): Promise<ValidationResult> {
    return await this.contentValidator.validateContent(content);
  }

  /**
   * Analyzes sentiment of content
   */
  public async analyzeSentiment(
    content: string,
  ): Promise<"positive" | "negative" | "neutral"> {
    return await this.contentValidator.analyzeSentiment(content);
  }

  /**
   * Gets validation statistics
   * Note: Only safe memories are stored, so rejected content is not tracked
   */
  public async getValidationStats(): Promise<{
    totalMemories: number;
    safeMemories: number;
    rejectedMemories: number;
    violationTypes: Record<string, number>;
  }> {
    try {
      const totalMemories = await Memory.countDocuments();
      const safeMemories = totalMemories; // All stored memories are safe
      const rejectedMemories = 0; // Rejected content is not stored

      // Since we don't store rejected content, we can't track violation types
      const violationTypes: Record<string, number> = {};

      return {
        totalMemories,
        safeMemories,
        rejectedMemories,
        violationTypes,
      };
    } catch (error) {
      console.error("Error getting validation stats:", error);
      throw new Error("Failed to get validation statistics");
    }
  }
}
