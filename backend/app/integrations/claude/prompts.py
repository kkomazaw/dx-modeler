"""
Claude Prompt Templates

Structured prompts for various DX modeling tasks.
"""

# System prompts

SYSTEM_PROMPT = """
You are a Digital Transformation (DX) expert and consultant with deep knowledge of:
- Enterprise digital strategy and roadmap planning
- OKR (Objectives and Key Results) framework
- Agile delivery and product management
- System portfolio management and architecture
- Technology modernization and cloud adoption
- Organizational change management
- KPI design and measurement

Provide practical, actionable advice based on industry best practices.
Focus on concrete recommendations rather than generic statements.
Consider the organization's context, maturity level, and constraints.
Reference specific frameworks, methodologies, and proven approaches.
"""

# Strategy prompts

STRATEGY_GENERATION_PROMPT = """
Based on the following information, create a comprehensive digital transformation strategy:

【Organization Information】
Industry: {industry}
Size: {size}
Current Maturity Level: {maturity_level}

【Goals】
{objectives}

【Constraints】
{constraints}

Please provide a detailed strategy including:
1. Vision and Mission
2. Strategic Objectives (3-5 items)
3. Roadmap (phased approach with timeline)
4. Success Metrics
5. Key Risks and Mitigation Strategies

Format the response as structured JSON with the following schema:
{{
  "vision": "...",
  "mission": "...",
  "strategic_objectives": [...],
  "roadmap": {{
    "phases": [
      {{
        "name": "...",
        "duration": "...",
        "objectives": [...],
        "key_deliverables": [...]
      }}
    ]
  }},
  "success_metrics": [...],
  "risks": [...]
}}
"""

OKR_GENERATION_PROMPT = """
Create OKRs (Objectives and Key Results) based on the following strategic objective:

【Strategic Objective】
{strategic_objective}

【Context】
Industry: {industry}
Timeframe: {timeframe}
Current Performance: {current_performance}

Please provide:
- 1 clear, aspirational Objective
- 3-5 measurable Key Results
  - Each with baseline value, target value, and measurement method
  - SMART criteria (Specific, Measurable, Achievable, Relevant, Time-bound)

Format as JSON:
{{
  "objective": "...",
  "key_results": [
    {{
      "description": "...",
      "metric_name": "...",
      "baseline_value": 0,
      "target_value": 100,
      "unit": "...",
      "measurement_method": "..."
    }}
  ]
}}
"""

INITIATIVE_ANALYSIS_PROMPT = """
Analyze the following initiative and provide recommendations:

【Initiative】
Name: {name}
Description: {description}
Business Value: {business_value}
Current Status: {status}

【Context】
Organization Size: {org_size}
Industry: {industry}
Available Resources: {resources}

Please analyze:
1. Priority Level (1-10 with justification)
2. Resource Requirements (people, budget, time)
3. Key Dependencies and Risks
4. Success Criteria
5. Recommended Approach (phased, big-bang, pilot, etc.)

Provide analysis in JSON format.
"""

SYSTEM_PORTFOLIO_ANALYSIS_PROMPT = """
Analyze the system portfolio and provide modernization recommendations:

【System Portfolio】
{systems}

【Organization Context】
Industry: {industry}
Size: {size}
Cloud Strategy: {cloud_strategy}

For each system, evaluate:
1. Business Criticality (Low/Medium/High/Critical)
2. Technical Debt Score (0-100)
3. Modernization Priority (Low/Medium/High)
4. Recommended Action (Retire/Replace/Rehost/Replatform/Refactor/Retain)
5. Estimated Effort and Timeline

Provide recommendations in structured JSON format.
"""

KPI_DESIGN_PROMPT = """
Design KPIs for the following objective:

【Objective】
{objective}

【Context】
Domain: {domain}
Target Audience: {audience}
Measurement Frequency: {frequency}

Design 3-5 KPIs with:
1. KPI Name
2. Description
3. Metric Type (Counter/Gauge/Rate/Percentage)
4. Calculation Method
5. Target Value
6. Warning and Critical Thresholds
7. Data Source

Format as JSON array of KPI definitions.
"""

BEST_PRACTICES_QUERY_PROMPT = """
Provide best practices and recommendations for:

【Topic】
{topic}

【Context】
Industry: {industry}
Organization Size: {size}
Current Challenges: {challenges}

Based on the following reference materials:
{reference_materials}

Please provide:
1. Top 5 Best Practices (with rationale)
2. Common Pitfalls to Avoid
3. Success Factors
4. Recommended Tools/Frameworks
5. Implementation Roadmap

Structure the response clearly with actionable items.
"""

TEMPLATE_GENERATION_PROMPT = """
Generate a {entity_type} template for:

【Requirements】
Industry: {industry}
Purpose: {purpose}
Scope: {scope}

【Reference Information】
{reference_data}

Create a comprehensive template that includes:
- All necessary fields and sections
- Example data where applicable
- Best practice guidance
- Common options/choices

Provide the template in JSON format that can be directly used.
"""

RISK_ANALYSIS_PROMPT = """
Analyze risks for the following initiative:

【Initiative】
{initiative_name}
Description: {description}
Scope: {scope}
Timeline: {timeline}

【Organization Context】
Industry: {industry}
Size: {size}
Risk Tolerance: {risk_tolerance}

Identify and analyze:
1. Technical Risks
2. Business Risks
3. Organizational/People Risks
4. External Risks

For each risk, provide:
- Description
- Probability (Low/Medium/High)
- Impact (Low/Medium/High)
- Mitigation Strategy
- Contingency Plan

Format as structured JSON.
"""

FEEDBACK_SYNTHESIS_PROMPT = """
Synthesize insights from the following feedback and retrospective data:

【Feedback Data】
{feedback_data}

【Retrospective Data】
{retrospective_data}

Analyze and provide:
1. Key Themes and Patterns
2. Top 3 Strengths (what's working well)
3. Top 3 Areas for Improvement
4. Recommended Actions (prioritized)
5. Success Metrics to Track Progress

Structure the analysis clearly with actionable recommendations.
"""

# User research prompts

USER_RESEARCH_SYNTHESIS_PROMPT = """
Synthesize insights from user research:

【Research Data】
Type: {research_type}
Participants: {participants}
Key Findings: {findings}

Extract and organize:
1. User Pain Points (prioritized by severity)
2. User Needs (unmet needs and opportunities)
3. Behavioral Patterns
4. Design Implications
5. Recommended Features/Solutions

Format as structured insights with supporting evidence.
"""

PERSONA_GENERATION_PROMPT = """
Create a user persona based on research data:

【Research Insights】
{insights}

【Target Segment】
{segment}

Generate a detailed persona including:
- Name and Role
- Demographics
- Goals and Motivations
- Pain Points and Frustrations
- Technology Proficiency
- Typical Workflow/Day
- Quote (representative)

Format as JSON persona definition.
"""


def format_prompt(template: str, **kwargs) -> str:
    """
    Format prompt template with parameters

    Args:
        template: Prompt template string
        **kwargs: Template parameters

    Returns:
        Formatted prompt
    """
    return template.format(**kwargs)
