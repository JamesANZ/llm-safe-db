import { Router } from "express";
import { MemoryController } from "../controllers/MemoryController";
import {
  validateStoreMemory,
  validateGetMemories,
} from "../middleware/validation";

const router = Router();
const memoryController = new MemoryController();

// Health check
router.get("/health", memoryController.healthCheck);

// Store a new memory (with validation)
router.post("/memories", validateStoreMemory, memoryController.storeMemory);

// Get memories
router.get("/memories", validateGetMemories, memoryController.getMemories);

// Search memories by keyword
router.get("/memories/search", memoryController.searchMemories);

// Validate content without storing
router.post("/validate", memoryController.validateContent);

// Get validation statistics
router.get("/stats", memoryController.getStats);

export default router;
