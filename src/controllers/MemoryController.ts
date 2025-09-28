import { Request, Response } from "express";
import { MemoryService } from "../services/MemoryService";

export class MemoryController {
  private memoryService: MemoryService;

  constructor() {
    this.memoryService = new MemoryService();
  }

  /**
   * Store a new memory after validation
   */
  public storeMemory = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.memoryService.storeMemory(req.body);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error("Error in storeMemory controller:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: "Failed to process request",
      });
    }
  };

  /**
   * Get memories for a user or session
   */
  public getMemories = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, sessionId, limit } = req.query as {
        userId?: string;
        sessionId?: string;
        limit?: number;
      };

      const memories = await this.memoryService.getMemories(
        userId,
        sessionId,
        limit,
      );

      res.status(200).json({
        success: true,
        message: "Memories retrieved successfully",
        data: {
          memories,
          count: memories.length,
        },
      });
    } catch (error) {
      console.error("Error in getMemories controller:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: "Failed to retrieve memories",
      });
    }
  };

  /**
   * Search memories by keyword (similar to memory-mcp)
   */
  public searchMemories = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const { keyword, userId, sessionId, limit } = req.query as {
        keyword: string;
        userId?: string;
        sessionId?: string;
        limit?: string;
      };

      if (!keyword) {
        res.status(400).json({
          success: false,
          message: "Keyword is required for search",
        });
        return;
      }

      const memories = await this.memoryService.searchMemories(
        keyword,
        userId,
        sessionId,
        limit ? parseInt(limit) : 50,
      );

      res.status(200).json({
        success: true,
        message: "Memories found successfully",
        data: {
          memories,
          count: memories.length,
          keyword,
        },
      });
    } catch (error) {
      console.error("Error in searchMemories controller:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: "Failed to search memories",
      });
    }
  };

  /**
   * Validate content without storing it
   */
  public validateContent = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    try {
      const { content } = req.body;

      if (!content || typeof content !== "string") {
        res.status(400).json({
          success: false,
          message: "Content is required and must be a string",
        });
        return;
      }

      const validationResult =
        await this.memoryService.validateContent(content);
      const sentiment = await this.memoryService.analyzeSentiment(content);

      res.status(200).json({
        success: true,
        message: "Content validation completed",
        data: {
          validationResult,
          sentiment,
        },
      });
    } catch (error) {
      console.error("Error in validateContent controller:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: "Failed to validate content",
      });
    }
  };

  /**
   * Get validation statistics
   */
  public getStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.memoryService.getValidationStats();

      res.status(200).json({
        success: true,
        message: "Statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      console.error("Error in getStats controller:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: "Failed to retrieve statistics",
      });
    }
  };

  /**
   * Health check endpoint
   */
  public healthCheck = async (req: Request, res: Response): Promise<void> => {
    res.status(200).json({
      success: true,
      message: "Server is healthy",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    });
  };
}
