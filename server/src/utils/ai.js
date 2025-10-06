export async function getTaskGuidance({ title, description, priority, skillLevel }) {
  // Simple heuristic guidance; if OPENAI_API_KEY is set, we could integrate, but keep it stubbed for now
  const suggestions = [];
  if (priority === 'Critical' || priority === 'High') suggestions.push('Break the task into smaller sub-tasks and tackle the riskiest part first.');
  if ((description || '').toLowerCase().includes('api')) suggestions.push('Verify API contracts and add request/response examples.');
  if ((description || '').toLowerCase().includes('ui')) suggestions.push('Create wireframes or sketches before implementation.');
  if (skillLevel === 'beginner') suggestions.push('Search for official documentation and complete a quick tutorial on the core topic.');
  suggestions.push('Define a clear definition of done and write acceptance criteria.');
  return {
    guidance: `Here is a recommended approach for: ${title}`,
    steps: [
      'Clarify requirements and constraints with your mentor/project manager.',
      'Draft a simple plan with milestones and estimations.',
      'Implement iteratively, testing after each step.',
      'Request a peer review before marking as Completed.'
    ],
    suggestions
  };
}

export async function generateAIAnalysis({ analyticsData, userPerformances, timeRange }) {
  try {
    // Check if Gemini API key is available
    const geminiApiKey = process.env.GEMINI_API_KEY;
    
    if (!geminiApiKey) {
      // Fallback to rule-based analysis if no API key
      return generateRuleBasedAnalysis({ analyticsData, userPerformances, timeRange });
    }

    // Use Gemini AI for analysis
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
    Analyze the following performance analytics data and provide insights:

    Analytics Data:
    - Total Users: ${analyticsData.totalUsers}
    - Active Users: ${analyticsData.activeUsers}
    - Project Managers: ${analyticsData.projectManagers}
    - Contributors: ${analyticsData.contributors}
    - Average Performance: ${analyticsData.averagePerformance.toFixed(1)}%
    - Time Range: ${timeRange}

    Top Performers:
    ${analyticsData.topPerformers.slice(0, 5).map(p => 
      `- ${p.firstName} ${p.lastName} (${p.role}): ${p.performanceMetrics.overallScore.toFixed(1)}%`
    ).join('\n')}

    Role Performance:
    ${analyticsData.rolePerformance.map(r => 
      `- ${r.role}: ${r.averageScore.toFixed(1)}% (${r.userCount} users)`
    ).join('\n')}

    Batch Performance:
    ${analyticsData.batchPerformance.map(b => 
      `- ${b.batch}: ${b.averageScore.toFixed(1)}% (${b.userCount} users)`
    ).join('\n')}

    Please provide:
    1. Executive Summary (2-3 sentences)
    2. Key Insights (3-5 bullet points)
    3. Recommendations (3-5 actionable items)
    4. Risk Factors (2-3 potential issues)
    5. Opportunities (2-3 growth areas)

    Format as JSON with keys: summary, insights, recommendations, riskFactors, opportunities
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Try to parse JSON response
    try {
      const analysis = JSON.parse(text);
      return analysis;
    } catch (parseError) {
      // If JSON parsing fails, return structured response
      return {
        summary: text.substring(0, 200) + "...",
        insights: [
          "AI analysis completed but response format needs adjustment",
          "Consider reviewing the generated content manually"
        ],
        recommendations: [
          "Implement the AI analysis improvements",
          "Review and refine the analysis process"
        ],
        riskFactors: ["AI response parsing issues"],
        opportunities: ["Improve AI integration for better insights"]
      };
    }
  } catch (error) {
    console.error('Gemini AI analysis error:', error);
    // Fallback to rule-based analysis
    return generateRuleBasedAnalysis({ analyticsData, userPerformances, timeRange });
  }
}

function generateRuleBasedAnalysis({ analyticsData, userPerformances, timeRange }) {
  const avgPerformance = analyticsData.averagePerformance;
  const totalUsers = analyticsData.totalUsers;
  const activeUsers = analyticsData.activeUsers;
  const topPerformers = analyticsData.topPerformers;

  // Generate insights based on data
  const insights = [];
  const recommendations = [];
  const riskFactors = [];
  const opportunities = [];

  // Performance insights
  if (avgPerformance >= 80) {
    insights.push("Overall performance is excellent with high user engagement");
    opportunities.push("Leverage top performers to mentor others");
  } else if (avgPerformance >= 60) {
    insights.push("Performance is good but has room for improvement");
    recommendations.push("Implement targeted training programs for underperforming users");
  } else {
    insights.push("Performance needs immediate attention and improvement");
    riskFactors.push("Low performance may impact project delivery");
    recommendations.push("Conduct performance reviews and provide additional support");
  }

  // User engagement insights
  const engagementRate = (activeUsers / totalUsers) * 100;
  if (engagementRate >= 90) {
    insights.push("Excellent user engagement with high active user rate");
  } else if (engagementRate >= 70) {
    insights.push("Good user engagement but some users may need motivation");
    recommendations.push("Implement engagement initiatives for inactive users");
  } else {
    insights.push("Low user engagement requires immediate attention");
    riskFactors.push("Low engagement may lead to project delays");
    recommendations.push("Investigate reasons for low engagement and implement solutions");
  }

  // Role-based insights
  const pmPerformance = analyticsData.rolePerformance.find(r => r.role === 'ProjectManager');
  const contributorPerformance = analyticsData.rolePerformance.find(r => r.role === 'Contributor');
  
  if (pmPerformance && contributorPerformance) {
    if (pmPerformance.averageScore > contributorPerformance.averageScore + 10) {
      insights.push("Project Managers are significantly outperforming contributors");
      opportunities.push("Share PM best practices with contributor teams");
    } else if (contributorPerformance.averageScore > pmPerformance.averageScore + 10) {
      insights.push("Contributors are outperforming Project Managers");
      riskFactors.push("PM performance gap may affect project leadership");
      recommendations.push("Provide additional leadership training for Project Managers");
    }
  }

  // Batch insights
  if (analyticsData.batchPerformance.length > 1) {
    const bestBatch = analyticsData.batchPerformance.reduce((best, current) => 
      current.averageScore > best.averageScore ? current : best
    );
    const worstBatch = analyticsData.batchPerformance.reduce((worst, current) => 
      current.averageScore < worst.averageScore ? current : worst
    );
    
    if (bestBatch.averageScore - worstBatch.averageScore > 20) {
      insights.push(`Significant performance gap between batches (${bestBatch.batch} vs ${worstBatch.batch})`);
      recommendations.push(`Implement cross-batch mentoring between ${bestBatch.batch} and ${worstBatch.batch}`);
    }
  }

  // Top performers insights
  if (topPerformers.length > 0) {
    const topScore = topPerformers[0].performanceMetrics.overallScore;
    if (topScore >= 90) {
      insights.push("Exceptional top performers setting high standards");
      opportunities.push("Create leadership opportunities for top performers");
    }
  }

  // Time-based insights
  if (timeRange === '30d') {
    insights.push("Analysis covers recent 30-day performance trends");
    recommendations.push("Monitor weekly performance trends for early intervention");
  } else if (timeRange === '90d') {
    insights.push("Analysis covers quarterly performance patterns");
    opportunities.push("Use quarterly data for strategic planning and resource allocation");
  }

  return {
    summary: `Performance analysis for ${totalUsers} users over ${timeRange} shows ${avgPerformance.toFixed(1)}% average performance with ${activeUsers} active users. ${insights[0] || 'Overall performance is within expected ranges.'}`,
    insights: insights.slice(0, 5),
    recommendations: recommendations.slice(0, 5),
    riskFactors: riskFactors.slice(0, 3),
    opportunities: opportunities.slice(0, 3)
  };
}
