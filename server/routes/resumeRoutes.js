import express from 'express';
import { 
  uploadResume, 
  getResumes, 
  getResume, 
  deleteResume, 
  getAnalysis, 
  getSuggestions, 
  jobMatch, 
  chat, 
  getDashboardStats 
} from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/dashboard/stats', protect, getDashboardStats);
router.post('/upload', protect, upload.single('resume'), uploadResume);
router.post('/chat', protect, chat);
router.get('/', protect, getResumes);
router.get('/:id', protect, getResume);
router.delete('/:id', protect, deleteResume);
router.get('/:id/analysis', protect, getAnalysis);
router.get('/:id/suggestions', protect, getSuggestions);
router.post('/:id/job-match', protect, jobMatch);

export default router;
