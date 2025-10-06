import mongoose from 'mongoose'

const IssueSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  description: { 
    type: String, 
    required: true, 
    trim: true 
  },
  category: { 
    type: String, 
    enum: ['bug', 'security', 'performance', 'compatibility', 'ui_ux', 'integration'], 
    default: 'bug' 
  },
  severity: { 
    type: String, 
    enum: ['critical', 'high', 'medium', 'low', 'info'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['open', 'in_progress', 'testing', 'resolved', 'closed', 'duplicate', 'wontfix'], 
    default: 'open' 
  },
  type: { 
    type: String, 
    enum: ['bug', 'feature', 'enhancement', 'task'], 
    default: 'bug' 
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  assignee: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  milestone: { 
    type: String, 
    trim: true 
  },
  labels: [{ 
    type: String, 
    trim: true 
  }],
  attachments: [{ 
    type: String 
  }],
  affectedComponents: [{ 
    type: String, 
    trim: true 
  }],
  affectedVersions: [{ 
    type: String, 
    trim: true 
  }],
  reproductionSteps: [{ 
    type: String, 
    trim: true 
  }],
  expectedBehavior: { 
    type: String, 
    trim: true 
  },
  actualBehavior: { 
    type: String, 
    trim: true 
  },
  environment: {
    os: { type: String, trim: true },
    browser: { type: String, trim: true },
    device: { type: String, trim: true },
    version: { type: String, trim: true }
  },
  linkedIssues: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Issue' 
  }],
  subtasks: [{
    title: { 
      type: String, 
      required: true, 
      trim: true 
    },
    status: { 
      type: String, 
      enum: ['open', 'in_progress', 'completed'], 
      default: 'open' 
    },
    assignee: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    }
  }],
  resolution: { 
    type: String, 
    trim: true 
  }
}, { 
  timestamps: true 
})

export const Issue = mongoose.model('Issue', IssueSchema)