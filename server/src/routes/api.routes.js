import express from 'express'

// Initialize router
const router = express.Router()

// API Health endpoint
router.get('/health', (req, res) => {
  res.json({ message: 'Unauthorized' })
})

export default router
