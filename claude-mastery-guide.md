# The Claude Mastery Guide: Top 1% Practitioner Reference

> A comprehensive study document covering everything you need to master Claude — from basic API usage to advanced agentic systems, model selection, prompt engineering, and production best practices.

---

## Table of Contents

1. [Model Landscape & Selection](#1-model-landscape--selection)
2. [Core API Mechanics](#2-core-api-mechanics)
3. [Prompt Engineering Mastery](#3-prompt-engineering-mastery)
4. [Extended Thinking & Reasoning](#4-extended-thinking--reasoning)
5. [Tool Use & Agentic Patterns](#5-tool-use--agentic-patterns)
6. [Prompt Caching & Cost Optimization](#6-prompt-caching--cost-optimization)
7. [Streaming & Long Outputs](#7-streaming--long-outputs)
8. [Structured Outputs](#8-structured-outputs)
9. [Managed Agents (Server-Orchestrated)](#9-managed-agents-server-orchestrated)
10. [Advanced Features Deep Dive](#10-advanced-features-deep-dive)
11. [Platform Availability & Provider Clients](#11-platform-availability--provider-clients)
12. [Production Patterns & Error Handling](#12-production-patterns--error-handling)
13. [Security Best Practices](#13-security-best-practices)
14. [Common Pitfalls & Anti-Patterns](#14-common-pitfalls--anti-patterns)
15. [Quick Reference Cheatsheet](#15-quick-reference-cheatsheet)

---

## 1. Model Landscape & Selection

### Current Model Lineup (2026)

| Model | ID | Context | Max Output | Best For | $/MTok In/Out |
|---|---|---|---|---|---|
| **Claude Fable 5** | `claude-fable-5` | 1M | 128K | Hardest reasoning, long-horizon agentic | $10/$50 |
| **Claude Mythos 5** | `claude-mythos-5` | 1M | 128K | Same as Fable 5 (Project Glasswing only) | $10/$50 |
| **Claude Opus 4.8** | `claude-opus-4-8` | 1M | 128K | Autonomous agentic, knowledge work | $5/$25 |
| **Claude Opus 4.7** | `claude-opus-4-7` | 1M | 128K | Long-horizon agentic, vision, memory | $5/$25 |
| **Claude Sonnet 4.6** | `claude-sonnet-4-6` | 1M | 64K | Best speed/intelligence balance | $3/$15 |
| **Claude Haiku 4.5** | `claude-haiku-4-5` | 200K | 64K | Fastest, most cost-effective | $1/$5 |

### Model Selection Decision Tree

```
What matters most?
├── Maximum intelligence, long-horizon work → claude-fable-5
├── Best overall capability + cost balance → claude-opus-4-8 (DEFAULT)
├── Fast turnaround, production at scale → claude-sonnet-4-6
└── Speed-critical, simple tasks → claude-haiku-4-5
```

### Critical Model ID Rules

- **NEVER append date suffixes** — use `claude-opus-4-8`, NOT `claude-opus-4-8-20251101`
- Bedrock adds `anthropic.` prefix: `anthropic.claude-opus-4-8`
- Vertex uses bare IDs for current-gen, `@` for snapshots: `claude-haiku-4-5@20251001`
- **Default to `claude-opus-4-8`** unless the user asks for something else

### Model Capability Matrix

| Feature | Fable 5 | Opus 4.8 | Opus 4.7 | Sonnet 4.6 | Haiku 4.5 |
|---|---|---|---|---|---|
| Adaptive thinking | always on | yes | yes | yes | no |
| Effort parameter | low→max | low→max | low→xhigh | yes | no |
| 128K output | yes | yes | yes | no (64K) | no |
| Task budgets | yes | yes | yes | no | no |
| Mid-session system msgs | no | yes | no | no | no |
| Prefill support | no | no | no | no | yes |
| sampling params (temp/top_p) | no | no | no | yes | yes |

---

## 2. Core API Mechanics

### Basic Message Structure

```python
import anthropic
client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=16000,
    system="You are a helpful assistant.",  # optional
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

# ALWAYS narrow by .type before reading .text
for block in response.content:
    if block.type == "text":
        print(block.text)
```

### Response Object Anatomy

```python
response.id               # "msg_01XFDUDYJgAACzvnptvVoYEL"
response.model            # "claude-opus-4-8"
response.stop_reason      # "end_turn" | "max_tokens" | "tool_use" | "pause_turn" | "refusal"
response.stop_details     # populated ONLY when stop_reason == "refusal"
response.usage.input_tokens
response.usage.output_tokens
response.usage.cache_read_input_tokens    # prompt caching
response.usage.cache_creation_input_tokens
response._request_id      # for debugging with Anthropic support
```

### Stop Reasons — Handle All of Them

| `stop_reason` | Meaning | Action |
|---|---|---|
| `end_turn` | Normal completion | Read content |
| `max_tokens` | Hit output cap | Increase `max_tokens` or stream |
| `tool_use` | Model wants to call a tool | Execute tools, feed results back |
| `pause_turn` | Server-side tool loop limit | Re-send without adding user message |
| `refusal` | Safety classifier declined | Check `stop_details`, handle gracefully |

```python
# CORRECT pattern
if response.stop_reason == "refusal":
    handle_refusal()
elif response.stop_reason == "tool_use":
    # execute tools
    pass
else:
    content = response.content[0].text  # safe here
```

### Multi-Turn Conversations

The API is **stateless** — you must send the full history every time:

```python
messages = []

def chat(user_input: str) -> str:
    messages.append({"role": "user", "content": user_input})
    response = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=4096,
        messages=messages
    )
    assistant_text = next(b.text for b in response.content if b.type == "text")
    messages.append({"role": "assistant", "content": assistant_text})
    return assistant_text
```

---

## 3. Prompt Engineering Mastery

### The Hierarchy of Control

```
System Prompt (operator authority)
    └── defines persona, capabilities, constraints
User Messages (user content)
    └── actual requests and context
Mid-conversation System Messages (Opus 4.8 only)
    └── operator instructions that arrive dynamically
```

### Instruction Following — Model-Specific Behavior

**Opus 4.8 / Fable 5** — Very literal. Prompts written to "overcome reluctance" on older models now overtrigger:

```
WRONG: CRITICAL: YOU MUST use the search tool when...
RIGHT: Use the search tool when...

WRONG: If in doubt, always call the API
RIGHT: Call the API when the user's request requires current data
```

**Fable 5 behavioral patterns** — address these explicitly:
- More narration by default → add silence instructions for coding agents
- More asking/confirmation → add autonomy grants for small decisions
- More thorough but can over-plan → add anti-overplanning instructions
- Strong design aesthetic (cream/serif) → specify palette or use "propose 4 directions" pattern

### Effective System Prompt Structure

```python
system = """
# Role and Purpose
You are [specific role]. Your primary function is [specific purpose].

# Communication Style
[Explicit tone, length, format instructions]
- Be direct; skip preambles like "Based on your request..."
- Respond only with your final answer

# Tool Usage
[When to use each tool — be PRESCRIPTIVE, not just descriptive]
- Use `search` when the answer depends on information not in the conversation
- Use `memory` to record user preferences before ending sessions

# Constraints
[What NOT to do]
"""
```

### Mid-Conversation System Messages (Opus 4.8 only)

```python
# Inject operator instructions mid-session without invalidating cache
response = client.messages.create(
    model="claude-opus-4-8",
    system=[{"type": "text", "text": STABLE_SYSTEM, "cache_control": {"type": "ephemeral"}}],
    messages=[
        *history,
        {"role": "user", "content": user_message},
        {"role": "system", "content": "Terse mode enabled — keep responses under 40 words."},
    ],
)
# No beta header needed. Cannot be messages[0].
```

---

## 4. Extended Thinking & Reasoning

### Adaptive Thinking (Current Standard — Opus 4.6+)

```python
# CORRECT for Fable 5, Opus 4.8/4.7/4.6, Sonnet 4.6
response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=16000,
    thinking={"type": "adaptive", "display": "summarized"},  # display optional
    output_config={"effort": "high"},
    messages=[{"role": "user", "content": "Solve this problem..."}]
)

# Access thinking
for block in response.content:
    if block.type == "thinking":
        print(f"[THINKING] {block.thinking}")
    elif block.type == "text":
        print(f"[ANSWER] {block.text}")
```

### What NOT to Do (Will 400 on newer models)

```python
# BROKEN on Fable 5, Opus 4.8/4.7 — returns 400
thinking={"type": "enabled", "budget_tokens": 10000}

# BROKEN on Fable 5 specifically — returns 400
thinking={"type": "disabled"}
# FIX: just omit the thinking parameter entirely on Fable 5

# BROKEN on Opus 4.8/4.7 — returns 400
temperature=0.7  # remove ALL sampling parameters
```

### Effort Levels

| Level | Best For |
|---|---|
| `low` | Simple tasks, latency-sensitive, subagents |
| `medium` | Cost-sensitive with quality tradeoff |
| `high` | **Default** — most intelligence-sensitive work |
| `xhigh` | Coding and agentic use cases (Opus 4.7+) |
| `max` | Hardest tasks where cost doesn't matter |

```python
output_config={"effort": "high"}  # inside output_config, NOT top-level
```

### `display` Parameter for Thinking

```python
# Default on Opus 4.7/4.8/Fable 5 is "omitted" (empty string in thinking field)
# If you show reasoning to users, set explicitly:
thinking={"type": "adaptive", "display": "summarized"}
# "omitted" = thinking runs but text is empty (appears as a pause)
# "summarized" = readable summary of reasoning
```

### Thinking in Multi-Turn (Critical Rules)

1. **Pass thinking blocks back unchanged** — the API verifies integrity
2. **Include empty-text thinking blocks** — pass them back even if text=""
3. **Fable 5 thinking to other model** — blocks are silently dropped (not billed, not an error)
4. **Never edit or reconstruct thinking blocks** — this causes 400 errors

---

## 5. Tool Use & Agentic Patterns

### Tool Definition Best Practices

```python
tools = [{
    "name": "search_database",           # descriptive, action-oriented
    "description": """Search the product database for items matching a query.
    Call this when: the user asks about product availability, prices, or specifications.
    Do NOT call this for: general knowledge questions not related to products.""",
    "input_schema": {
        "type": "object",
        "properties": {
            "query": {
                "type": "string",
                "description": "Search terms to find matching products"
            },
            "category": {
                "type": "string",
                "enum": ["electronics", "clothing", "books"],
                "description": "Optional category filter"
            }
        },
        "required": ["query"]
    }
}]
```

### The Agentic Loop Pattern

```python
messages = [{"role": "user", "content": user_input}]

while True:
    response = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=16000,
        tools=tools,
        messages=messages
    )

    if response.stop_reason == "end_turn":
        break

    # Handle server-side tool iteration limit
    if response.stop_reason == "pause_turn":
        messages.append({"role": "assistant", "content": response.content})
        continue  # Re-send, server resumes automatically

    # Collect ALL tool calls from this turn
    tool_results = []
    for block in response.content:
        if block.type == "tool_use":
            result = execute_tool(block.name, block.input)  # YOUR CODE
            tool_results.append({
                "type": "tool_result",
                "tool_use_id": block.id,   # MUST match
                "content": result
            })

    # Append FULL content, then ALL results in ONE user message
    messages.append({"role": "assistant", "content": response.content})
    messages.append({"role": "user", "content": tool_results})
```

### Tool Choice Options

```python
tool_choice={"type": "auto"}          # Claude decides (default)
tool_choice={"type": "any"}           # Must use at least one tool
tool_choice={"type": "tool", "name": "get_weather"}  # Force specific tool
tool_choice={"type": "none"}          # No tools allowed
# Add to any: "disable_parallel_tool_use": True  (force serial tool use)
```

### Parallel Tool Use

```python
# Claude may return MULTIPLE tool_use blocks in one response
# Execute them CONCURRENTLY, then return ALL results in ONE user message

import asyncio

async def execute_all_tools(tool_blocks):
    results = await asyncio.gather(*[
        execute_tool_async(block.name, block.input)
        for block in tool_blocks
    ])
    return [
        {"type": "tool_result", "tool_use_id": block.id, "content": result}
        for block, result in zip(tool_blocks, results)
    ]
```

### Strict Tool Use (Guaranteed Schema Validation)

```python
tools = [{
    "name": "book_flight",
    "description": "Book a flight",
    "strict": True,           # Goes on tool definition, NOT tool_choice
    "input_schema": {
        "type": "object",
        "properties": {
            "destination": {"type": "string"},
            "passengers": {"type": "integer"}
        },
        "required": ["destination", "passengers"],
        "additionalProperties": False    # REQUIRED for strict mode
    }
}]
```

### Server-Side Tools (No Client Execution Needed)

```python
# Web Search — declare and Claude handles everything
tools = [{"type": "web_search_20260209", "name": "web_search"}]

# Code Execution — sandboxed Python environment
tools = [{"type": "code_execution_20260120", "name": "code_execution"}]

# Web Fetch (retrieve specific URLs already in conversation)
tools = [{"type": "web_fetch_20260209", "name": "web_fetch"}]
```

---

## 6. Prompt Caching & Cost Optimization

### The Core Invariant

> **Prompt caching is a prefix match. Any change anywhere in the prefix invalidates everything after it.**

Render order: `tools` → `system` → `messages`

### Cache Control Syntax

```python
# Manual placement on specific block
system=[{
    "type": "text",
    "text": LARGE_STABLE_PROMPT,
    "cache_control": {"type": "ephemeral"}  # 5-minute TTL
}]

# Or 1-hour TTL
"cache_control": {"type": "ephemeral", "ttl": "1h"}

# Automatic (simplest) — caches last cacheable block
response = client.messages.create(
    model="claude-opus-4-8",
    cache_control={"type": "ephemeral"},  # top-level
    system=LARGE_PROMPT,
    messages=[...]
)
```

### Verifying Cache Hits

```python
print(response.usage.cache_creation_input_tokens)  # written (1.25x cost)
print(response.usage.cache_read_input_tokens)      # served (0.1x cost!)
print(response.usage.input_tokens)                 # uncached (1x cost)
# If cache_read_input_tokens is 0, check for silent invalidators
```

### Silent Cache Invalidators — The Audit Checklist

```python
# BREAKS CACHE — dynamic content in system prompt
system=f"Current date: {datetime.now()}"  # changes every request!

# BREAKS CACHE — non-deterministic serialization
json.dumps(data)  # dict ordering may vary
# FIX: json.dumps(data, sort_keys=True)

# BREAKS CACHE — UUIDs/random IDs in content
system=f"Session {uuid4()}: ..."

# BREAKS CACHE — varying tool set
# Tools render at position 0; any change invalidates everything
```

### Architecture for Maximum Cache Efficiency

```
STABLE ZONE (frozen)                   ← CACHE BREAKPOINT
  Tool definitions (sorted)
  Core system prompt
  Static context / docs

SESSION ZONE (per-session)             ← OPTIONAL BREAKPOINT
  User profile
  Session-specific context

VOLATILE ZONE (per-request)
  Current timestamp (if needed)
  The user's actual question
```

### Cache Pre-Warming

```python
# Fire before traffic to eliminate cold-start latency
client.messages.create(
    model="claude-opus-4-8",
    max_tokens=0,  # ZERO — just primes the cache, no output
    system=[{
        "type": "text",
        "text": SYSTEM_PROMPT,
        "cache_control": {"type": "ephemeral"}
    }],
    messages=[{"role": "user", "content": "warmup"}]
)
# Returns content: [], stop_reason: "max_tokens"
# Input tokens are cached; ZERO output tokens billed
```

---

## 7. Streaming & Long Outputs

### Basic Streaming Pattern

```python
# Use streaming for ANY max_tokens > ~16,000 to avoid HTTP timeouts
with client.messages.stream(
    model="claude-opus-4-8",
    max_tokens=64000,
    messages=[{"role": "user", "content": "Write a detailed analysis..."}]
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)

    # Get full message object at end
    final = stream.get_final_message()
    print(f"\nTokens: {final.usage.output_tokens}")
```

### Streaming with Thinking

```python
with client.messages.stream(
    model="claude-opus-4-8",
    max_tokens=64000,
    thinking={"type": "adaptive", "display": "summarized"},
) as stream:
    for event in stream:
        if event.type == "content_block_start":
            if event.content_block.type == "thinking":
                print("\n[Thinking...]")
        elif event.type == "content_block_delta":
            if event.delta.type == "thinking_delta":
                print(event.delta.thinking, end="")
            elif event.delta.type == "text_delta":
                print(event.delta.text, end="")
```

### Streaming in Tool Use Loops

```python
while True:
    with client.messages.stream(
        model="claude-opus-4-8",
        max_tokens=64000,
        tools=tools,
        messages=messages
    ) as stream:
        for text in stream.text_stream:
            print(text, end="", flush=True)

        response = stream.get_final_message()

    if response.stop_reason != "tool_use":
        break

    # Handle tools...
```

### Compaction for Long Conversations

```python
# Use when conversations may exceed context window
messages = []

response = client.beta.messages.create(
    betas=["compact-2026-01-12"],
    model="claude-opus-4-8",
    max_tokens=16000,
    messages=messages,
    context_management={"edits": [{"type": "compact_20260112"}]}
)

# CRITICAL: append response.content (not just text) to preserve compaction blocks
messages.append({"role": "assistant", "content": response.content})
```

---

## 8. Structured Outputs

### JSON Schema Outputs with Pydantic

```python
# Recommended: use messages.parse() with Pydantic
from pydantic import BaseModel
from typing import List

class ExtractedData(BaseModel):
    name: str
    email: str
    interests: List[str]
    demo_requested: bool

response = client.messages.parse(
    model="claude-opus-4-8",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Extract: Jane (jane@co.com), API interest, wants demo"}],
    output_format=ExtractedData,  # Pydantic model
)
data = response.parsed_output  # typed ExtractedData instance
print(data.name)  # "Jane"
```

### Raw Schema Output

```python
response = client.messages.create(
    model="claude-opus-4-8",
    max_tokens=1024,
    output_config={
        "format": {
            "type": "json_schema",
            "schema": {
                "type": "object",
                "properties": {
                    "sentiment": {"type": "string", "enum": ["positive", "negative", "neutral"]},
                    "score": {"type": "number"}
                },
                "required": ["sentiment", "score"],
                "additionalProperties": False
            }
        }
    },
    messages=[{"role": "user", "content": "Classify: I love this product!"}]
)
```

### Structured Output Limitations

- Cannot use with citations (returns 400)
- Cannot use with prefills (already banned on 4.6+)
- No recursive schemas
- No numerical constraints (min/max)
- Works with: streaming, batches, thinking, tool use

---

## 9. Managed Agents (Server-Orchestrated)

### The Fundamental Pattern

```
SETUP (once)                          RUNTIME (every invocation)
────────────────                      ────────────────────────────
environments.create()                 sessions.create(agent_id, env_id)
agents.create()          ──IDs──>    events.send(message)
   store IDs                          stream events
   in config                          handle tool calls
                                      sessions.archive()
```

**CRITICAL: NEVER call `agents.create()` in your request path!**

### Full Working Example

```python
# SETUP PHASE (run once, store IDs)
environment = client.beta.environments.create(
    name="my-dev-env",
    config={"type": "cloud", "networking": {"type": "unrestricted"}}
)

agent = client.beta.agents.create(
    name="Code Reviewer",
    model="claude-opus-4-8",
    system="You are a senior code reviewer. Be thorough.",
    tools=[
        {"type": "agent_toolset_20260401"},  # bash, read, write, grep, etc.
        {
            "type": "custom",
            "name": "run_tests",
            "description": "Run the project test suite.",
            "input_schema": {
                "type": "object",
                "properties": {"test_path": {"type": "string"}},
                "required": ["test_path"]
            }
        }
    ]
)

# Store agent.id and environment.id in config!
print(f"AGENT_ID={agent.id}")
print(f"ENV_ID={environment.id}")

# RUNTIME PHASE (every invocation)
AGENT_ID = os.environ["AGENT_ID"]
ENV_ID = os.environ["ENV_ID"]

session = client.beta.sessions.create(
    agent={"type": "agent", "id": AGENT_ID, "version": agent.version},
    environment_id=ENV_ID,
    title="Review PR #42",
    resources=[{
        "type": "github_repository",
        "url": "https://github.com/org/repo",
        "authorization_token": os.environ["GITHUB_TOKEN"],
        "mount_path": "/workspace/repo"
    }]
)

# Stream-first, THEN send message
with client.beta.sessions.events.stream(session_id=session.id) as stream:
    client.beta.sessions.events.send(
        session_id=session.id,
        events=[{"type": "user.message", "content": [{"type": "text", "text": "Review auth.py"}]}]
    )

    for event in stream:
        if event.type == "agent.message":
            for block in event.content:
                if block.type == "text":
                    print(block.text, end="", flush=True)

        elif event.type == "agent.custom_tool_use":
            result = run_tests(event.input["test_path"])
            client.beta.sessions.events.send(
                session_id=session.id,
                events=[{
                    "type": "user.custom_tool_result",
                    "custom_tool_use_id": event.id,
                    "content": [{"type": "text", "text": result}]
                }]
            )

        elif event.type == "session.status_idle":
            if event.stop_reason.type != "requires_action":
                break  # Terminal — task done
            # "requires_action" means waiting for tool result — loop continues

        elif event.type == "session.status_terminated":
            break
```

### Managed Agent Architecture

```
Agent (config: model, system, tools) → versioned, reusable
Environment (networking, cloud vs self-hosted) → reusable
Session → ephemeral, one per task run
  Resources: files, GitHub repos, memory stores
  Vault IDs: MCP credentials, env var secrets
  Event stream: SSE (streaming) or polling
```

### Vaults — Credential Management

```python
# Create vault (once per user/tenant)
vault = client.beta.vaults.create(display_name="Alice")

# Add MCP OAuth credential
credential = client.beta.vaults.credentials.create(
    vault.id,
    display_name="Alice's GitHub",
    auth={
        "type": "mcp_oauth",
        "mcp_server_url": "https://api.githubcopilot.com/mcp/",
        "access_token": ACCESS_TOKEN,
        "expires_at": "2026-06-01T00:00:00Z",
        "refresh": {
            "refresh_token": REFRESH_TOKEN,
            "client_id": CLIENT_ID,
            "token_endpoint": "https://github.com/login/oauth/access_token",
            "token_endpoint_auth": {"type": "none"}
        }
    }
)

# Anthropic auto-refreshes OAuth tokens!
session = client.beta.sessions.create(
    agent=agent.id,
    environment_id=env.id,
    vault_ids=[vault.id]
)
```

### Memory Stores (Cross-Session Persistence)

```python
# Create once, attach to sessions
store = client.beta.memory_stores.create(
    name="user-prefs",
    description="User preferences, learned behaviors, project context."
)

# Attach to session
session = client.beta.sessions.create(
    agent=agent.id,
    environment_id=env.id,
    resources=[{
        "type": "memory_store",
        "memory_store_id": store.id,
        "access": "read_write",
        "instructions": "Check this for user preferences before starting any task."
    }]
)
# Agent sees files at /mnt/memory/user-prefs/
```

---

## 10. Advanced Features Deep Dive

### Token Counting (Pre-flight Cost Estimation)

```python
# NEVER use tiktoken — it's OpenAI's tokenizer, wrong for Claude
count = client.messages.count_tokens(
    model="claude-opus-4-8",
    messages=[{"role": "user", "content": open("huge_doc.txt").read()}]
)
print(f"Input tokens: {count.input_tokens}")
estimated_cost = count.input_tokens * 5 / 1_000_000  # $5/MTok for Opus
```

### Message Batches (50% Cost Reduction)

```python
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request

# Create batch
batch = client.messages.batches.create(
    requests=[
        Request(
            custom_id=f"item-{i}",
            params=MessageCreateParamsNonStreaming(
                model="claude-haiku-4-5",  # Use cheaper model for batch
                max_tokens=256,
                messages=[{"role": "user", "content": item}]
            )
        )
        for i, item in enumerate(items_to_classify)
    ]
)

# Poll until complete
import time
while True:
    batch = client.messages.batches.retrieve(batch.id)
    if batch.processing_status == "ended":
        break
    time.sleep(60)

# Process results — ORDER IS NOT GUARANTEED, use custom_id
results = {}
for result in client.messages.batches.results(batch.id):
    if result.result.type == "succeeded":
        results[result.custom_id] = result.result.message.content[0].text
```

### Files API (Reuse Uploads)

```python
# Upload once
uploaded = client.beta.files.upload(
    file=("report.pdf", open("report.pdf", "rb"), "application/pdf")
)
file_id = uploaded.id  # Store this!

# Reference in multiple requests (no re-upload)
response = client.beta.messages.create(
    model="claude-opus-4-8",
    max_tokens=4096,
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "Summarize key findings"},
            {
                "type": "document",
                "source": {"type": "file", "file_id": file_id},
                "citations": {"enabled": True}
            }
        ]
    }],
    betas=["files-api-2025-04-14"]
)
```

### Fast Mode (Research Preview — Opus 4.8/4.7 only)

```python
# Up to 2.5x faster output, premium pricing, same model quality
response = client.beta.messages.create(
    model="claude-opus-4-8",
    max_tokens=4096,
    speed="fast",
    betas=["fast-mode-2026-02-01"],
    messages=[{"role": "user", "content": "..."}]
)
# Has separate rate limit pool from standard Opus
# Not available with Batch API
```

### Task Budgets (Fable 5, Opus 4.8/4.7)

```python
# Tell Claude its token budget for the whole agentic loop
response = client.beta.messages.create(
    betas=["task-budgets-2026-03-13"],
    model="claude-opus-4-8",
    max_tokens=128000,    # hard cap
    thinking={"type": "adaptive"},
    output_config={
        "effort": "high",
        "task_budget": {"type": "tokens", "total": 64000}  # model-visible budget
    },
    messages=[...]
)
# minimum task_budget.total is 20,000 tokens
```

---

## 11. Platform Availability & Provider Clients

### Provider Client Reference

```python
# First-party API (default)
from anthropic import Anthropic
client = Anthropic()

# Amazon Bedrock (Mantle client)
from anthropic import AnthropicBedrockMantle
client = AnthropicBedrockMantle(aws_region="us-east-1")
# Model IDs need prefix: "anthropic.claude-opus-4-8"

# Google Vertex AI
from anthropic import AnthropicVertex
client = AnthropicVertex(project_id="my-project", region="us-east5")
# Bare model IDs: "claude-opus-4-8"

# Claude Platform on AWS (Anthropic-operated, full parity)
from anthropic import AnthropicAWS
client = AnthropicAWS()  # needs AWS_REGION + ANTHROPIC_AWS_WORKSPACE_ID

# Microsoft Foundry
from anthropic import AnthropicFoundry
client = AnthropicFoundry(api_key=..., resource="...")
```

### Platform Feature Availability (Key Differences)

| Feature | 1P | Bedrock | Vertex | Foundry |
|---|---|---|---|---|
| Managed Agents | yes | no | no | no |
| Web search | yes | no | basic only | beta |
| Code execution | yes | no | no | beta |
| Message Batches | yes | no | no | no |
| Fast Mode | yes | no | no | no |
| Mid-session system msgs | yes | no | no | no |

---

## 12. Production Patterns & Error Handling

### Comprehensive Error Handling

```python
import anthropic
import time

def call_with_retry(client, max_retries=3, **kwargs):
    for attempt in range(max_retries):
        try:
            return client.messages.create(**kwargs)

        except anthropic.NotFoundError as e:
            # 404 — bad model ID or endpoint. Don't retry.
            raise

        except anthropic.BadRequestError as e:
            # 400 — check e.message for details
            if "budget_tokens" in str(e):
                raise ValueError("Remove budget_tokens, use adaptive thinking") from e
            raise

        except anthropic.RateLimitError as e:
            retry_after = int(e.response.headers.get("retry-after", "60"))
            if attempt < max_retries - 1:
                time.sleep(retry_after)
                continue
            raise

        except anthropic.APIStatusError as e:
            if e.status_code >= 500 and attempt < max_retries - 1:
                time.sleep(2 ** attempt)  # exponential backoff
                continue
            raise

        except anthropic.APIConnectionError:
            if attempt < max_retries - 1:
                time.sleep(1)
                continue
            raise
```

### Handling the Refusal Stop Reason (Fable 5)

```python
# Always check stop_reason BEFORE accessing content
response = client.beta.messages.create(
    model="claude-fable-5",
    max_tokens=1024,
    betas=["server-side-fallback-2026-06-01"],
    fallbacks=[{"model": "claude-opus-4-8"}],  # DEFAULT to having this
    messages=[...]
)

if response.stop_reason == "refusal":
    # Pre-output refusal: empty content, not billed
    # Mid-stream refusal: partial content, billed — discard
    category = response.stop_details.category if response.stop_details else None
    handle_refusal(category)
else:
    text = response.content[0].text
```

### Logging & Debugging

```python
# Always log request_id for support tickets
response = client.messages.create(...)
logger.info(f"request_id={response._request_id}, tokens={response.usage.output_tokens}")

# Access raw headers
raw = client.messages.with_raw_response.create(...)
print(raw.headers.get("request-id"))
message = raw.parse()
```

### Workload Identity Federation (Production Auth)

```python
# For CI/servers — no static API keys needed
# Set these env vars (all required):
# ANTHROPIC_FEDERATION_RULE_ID
# ANTHROPIC_ORGANIZATION_ID
# ANTHROPIC_SERVICE_ACCOUNT_ID
# ANTHROPIC_IDENTITY_TOKEN_FILE (or ANTHROPIC_IDENTITY_TOKEN)
#
# UNSET ANTHROPIC_API_KEY (it outranks WIF even if empty!)

client = Anthropic()  # auto-detects WIF, auto-refreshes tokens
```

---

## 13. Security Best Practices

### Tool Security

```python
# DANGEROUS — agent can do anything
def handle_bash(command):
    return subprocess.run(command, shell=True, capture_output=True).stdout

# SAFE — validate and restrict
import shlex
ALLOWED_COMMANDS = {"ls", "cat", "grep", "find", "python"}

def handle_bash(command: str) -> str:
    try:
        parts = shlex.split(command)
    except ValueError:
        return "Error: invalid command syntax"

    if not parts or parts[0] not in ALLOWED_COMMANDS:
        return f"Error: command '{parts[0]}' not allowed"

    result = subprocess.run(
        parts,
        capture_output=True,
        text=True,
        timeout=30,
        cwd="/workspace"  # restrict working directory
    )
    return result.stdout + result.stderr
```

### File Path Security (Prevent Path Traversal)

```python
import pathlib

WORKSPACE = pathlib.Path("/workspace").resolve()

def safe_path(model_supplied_path: str) -> pathlib.Path:
    resolved = (WORKSPACE / model_supplied_path).resolve()
    if not resolved.is_relative_to(WORKSPACE):
        raise ValueError(f"Path traversal attempt: {model_supplied_path}")
    return resolved
```

### Credential Security with Vaults

```python
# CORRECT: Credentials go in vaults, never in system prompts or messages
system = "You have access to GitHub via the provided MCP server."

# WRONG: Never do this
system = f"Your GitHub token is: {GITHUB_TOKEN}"
# This persists in session history and is retrievable via events.list()!
```

---

## 14. Common Pitfalls & Anti-Patterns

### API Usage Pitfalls

```
Using tiktoken for token counting → use count_tokens API
budget_tokens on Opus 4.7/4.8/Fable 5 → use adaptive thinking
temperature/top_p on Opus 4.7+ → remove these parameters
Prefilling assistant turn on Opus 4.6+ → use structured outputs
Reading content[0] before checking stop_reason → check stop_reason first!
Using output_format (deprecated) → use output_config.format
model="claude-opus-4-8-20251114" (with date) → use "claude-opus-4-8"
```

### Streaming Pitfalls

```
Non-streaming with max_tokens > 16000 → SDK will timeout
Wrapping stream events in new Promise() → use stream.finalMessage()
Assuming content arrives in order from SSE → use finalMessage() for safety
```

### Tool Use Pitfalls

```
Splitting parallel tool results across multiple user messages
   → ALL results in ONE user message
Putting strict=true on tool_choice instead of tool definition
Using web_search_20260209 + code_execution together (double execution env)
Custom tool named "bash" with your own schema (different from built-in bash)
String-matching raw tool input JSON → parse with json.loads() first
```

### Prompt Caching Pitfalls

```
datetime.now() in system prompt → use messages for dynamic content
json.dumps() without sort_keys → use sort_keys=True
Different model mid-conversation → invalidates entire cache
Adding/removing tools mid-session → invalidates from position 0
Two parallel requests with same prefix → both pay full price; fan-out after first response starts
```

### Managed Agents Pitfalls

```
agents.create() in request path → create ONCE, store ID, reuse
model/system/tools on sessions.create() → these go on agents.create()!
Sending user message before opening stream → open stream FIRST
Breaking on session.status_idle alone → check stop_reason, "requires_action" means keep going
Calling sessions.delete() immediately after seeing status_idle → small race; poll first
Secrets in system prompt or messages → use vaults for credentials
```

---

## 15. Quick Reference Cheatsheet

### Model ID Quick Reference

```python
"claude-fable-5"        # Hardest problems, 1M context
"claude-opus-4-8"       # DEFAULT — best Opus, autonomous agents
"claude-sonnet-4-6"     # Production at scale, speed+quality
"claude-haiku-4-5"      # Fastest, cheapest
```

### Thinking Configuration Quick Reference

```python
# Opus 4.6/4.7/4.8, Sonnet 4.6 — RECOMMENDED
thinking={"type": "adaptive"}

# With visible reasoning
thinking={"type": "adaptive", "display": "summarized"}

# Effort levels (inside output_config)
output_config={"effort": "high"}   # default, most work
output_config={"effort": "xhigh"}  # coding/agentic (4.7+)
output_config={"effort": "max"}    # hardest tasks
output_config={"effort": "low"}    # cost-sensitive, simple
```

### Cache Control Quick Reference

```python
# Automatic (simplest)
cache_control={"type": "ephemeral"}  # top-level parameter

# Manual on specific block
{"type": "text", "text": "...", "cache_control": {"type": "ephemeral"}}

# 1-hour TTL
{"type": "ephemeral", "ttl": "1h"}
```

### Stop Reason Handler Template

```python
def handle_response(response):
    match response.stop_reason:
        case "end_turn":
            return extract_text(response)
        case "tool_use":
            return execute_tools(response)
        case "max_tokens":
            raise ValueError("Increase max_tokens or use streaming")
        case "pause_turn":
            return "resend"  # re-send messages array, server resumes
        case "refusal":
            return handle_refusal(response.stop_details)
```

### Tool Runner Pattern (Python)

```python
from anthropic import beta_tool

@beta_tool
def get_weather(location: str, unit: str = "celsius") -> str:
    """Get current weather for a location.

    Args:
        location: City and state, e.g. "San Francisco, CA"
        unit: Temperature unit ("celsius" or "fahrenheit")
    """
    return f"72F and sunny in {location}"

runner = client.beta.messages.tool_runner(
    model="claude-opus-4-8",
    max_tokens=16000,
    tools=[get_weather],
    messages=[{"role": "user", "content": "Weather in Paris?"}]
)
for message in runner:
    print(message)
```

### Managed Agent Quick Setup

```python
# SETUP (once)
env = client.beta.environments.create(
    name="prod",
    config={"type": "cloud", "networking": {"type": "unrestricted"}}
)
agent = client.beta.agents.create(
    name="Assistant",
    model="claude-opus-4-8",
    tools=[{"type": "agent_toolset_20260401"}]
)
# Store env.id and agent.id!

# RUNTIME (every task)
session = client.beta.sessions.create(agent=agent.id, environment_id=env.id)
with client.beta.sessions.events.stream(session_id=session.id) as stream:
    client.beta.sessions.events.send(
        session_id=session.id,
        events=[{"type": "user.message", "content": [{"type": "text", "text": "Hello!"}]}]
    )
    for event in stream:
        if event.type == "agent.message":
            for b in event.content:
                if b.type == "text":
                    print(b.text, end="")
        elif event.type == "session.status_idle" and event.stop_reason.type != "requires_action":
            break
```

---

## Further Study Resources

| Topic | Where to Find |
|---|---|
| Model migration guide | `platform.claude.com/docs/en/about-claude/models/migration-guide` |
| Prompt caching deep-dive | `platform.claude.com/docs/en/build-with-claude/prompt-caching` |
| Managed Agents reference | `platform.claude.com/docs/en/managed-agents/overview` |
| Tool use concepts | `platform.claude.com/docs/en/agents-and-tools/tool-use/overview` |
| Extended thinking | `platform.claude.com/docs/en/build-with-claude/extended-thinking` |
| API reference | `platform.claude.com/docs/en/api/` |
| SDK repos | `github.com/anthropics/anthropic-sdk-python` |
| Claude Code CLI | `platform.claude.com/docs/en/api/sdks/cli` |

---

> **Study tip:** The single biggest differentiator for top-1% practitioners is understanding the **caching model** (where bytes go in the prompt prefix), **when adaptive thinking helps vs. hurts** (cost vs. intelligence tradeoff), and **correct managed agent lifecycle** (create agents once, not per-request). Master these three areas and you'll be ahead of 95% of users.
