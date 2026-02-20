import express from "express";
import { getAllContent, getContent, updateContent } from "../controllers/contentController.js";

const router = express.Router();

// Define routes
router.get('/all', getAllContent);
router.get('/:section', getContent);
router.put('/:section', updateContent); // Changed to PUT to match convention, but frontend must match

export default router;
