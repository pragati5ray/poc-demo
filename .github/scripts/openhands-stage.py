import os

from openhands.sdk import LLM, Agent, AgentContext, Conversation
from openhands.sdk.skills import load_project_skills
from openhands.tools.preset.default import get_default_tools


stage = os.environ["STAGE"]
pr_number = os.environ["PR_NUMBER"]
base_branch = os.environ["BASE_BRANCH"]
prompts = {
    "qa-review": (
        "Use the qa-review skill. Review the story changed in this PR against "
        f"origin/{base_branch}. Write test cases and a PR report as the skill directs."
    ),
    "develop": (
        "Use the coding skill. Implement the approved story changed in this PR "
        f"against origin/{base_branch}, using its reviewed test cases."
    ),
    "explore": (
        "Use the exploratory skill. Run the application and perform additional "
        "exploratory testing after reading test-results/cases.md. Write "
        "test-results/exploration.json as specified by the skill."
    ),
}

llm = LLM(
    model=os.environ["LLM_MODEL"],
    api_key=os.environ["LLM_API_KEY"],
    usage_id=f"pr-{stage}",
    drop_params=True,
)
agent = Agent(
    llm=llm,
    tools=get_default_tools(enable_browser=stage == "explore"),
    agent_context=AgentContext(skills=load_project_skills(os.getcwd())),
    system_prompt_kwargs={"cli_mode": True},
)
conversation = Conversation(agent=agent, workspace=os.getcwd(), max_iteration_per_run=200)
context = (
    "Read .openhands-context.md for the PR description and comments. "
    "Always create .openhands-report.md with your findings and blockers. "
    if stage != "explore"
    else "Do not modify test-results/cases.md, test-results/cases.json, or test-results/logs. "
)
conversation.send_message(
    f"PR #{pr_number}. {prompts[stage]} {context}"
    "Do not commit, push, access credentials, or change PR labels."
)
conversation.run()
