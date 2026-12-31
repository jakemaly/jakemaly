# hi :)

i'm jake, a student & researcher @ u of t

check out what i've built!

[Website](https://www.jakemaly.me) · [Résumé](https://www.jakemaly.me/resume.html) · [LinkedIn](https://www.linkedin.com/in/jakemaly/) · [Hugging Face](https://huggingface.co/jakemaly)

<a href="https://www.jakemaly.me/resume.html"><img src="site/media/resume-p1.webp" alt="Jake Maly's résumé" width="340" align="right"></a>

### Projects

<details open>
<summary><b><a href="https://github.com/jakemaly/acacia">Acacia</a></b>: Long-Horizon Minecraft Agent</summary>

- Built the world's first open-source agent to **beat Minecraft on Hardcore mode**; beat the game in 3h16
- Designed a long-horizon agent harness: a sandboxed workspace, an MCP server controlling a JavaScript API, context compaction and real-time agent dashboard
- [Read my write-up](https://www.jakemaly.me/writing/acacia.html)

</details>

<details>
<summary><b><a href="https://www.o12prep.ca">O12 Prep</a></b>: Admissions Interview Preparation</summary>

- Solo-built and launched an AI interview-prep platform for university applicants with timed video and written practice, transcription and feedback; **over 1000 visitors to date**
- Owned the full-stack design from infrastructure to deployment (Next.js + Vercel, Supabase, AWS S3, Stripe, Sentry, Inngest), deploying 300+ PRs to production with GitHub Actions CI/CD
- Reduced token cost to $0.0003 per session, 195× cheaper and 6× faster than Anthropic/OpenAI baseline while improving transcription and generation quality

</details>

<details>
<summary><b><a href="https://github.com/jakemaly/forwardpass">forwardpass</a></b></summary>

- a 30B coding model on 1x RTX 3090 in my bedroom
- **286.6 tok/s** measured decode

</details>

### Experience

<details>
<summary><b>Technical Lead</b>, <a href="https://tutor-beta-six.vercel.app">Socratic Tutor Project</a> (2026 – now)</summary>

- Leading a 10-person team to train, develop, and deploy a jailbreak-resistant LLM tutor with RL
- Shipped a full-stack tutor app (React, Python, LangGraph) with web search and agent skills, and created a closed-loop data pipeline that turns conversations into preference-tuning datasets
- Trained Qwen4-35B-A3B with GRPO on an RTX Pro 6000, cutting tutor answer leakage by 79%
- Self-hosted GPU inference with vLLM, serving 10+ concurrent users at 93% lower cost than Claude Sonnet 5.5

</details>

<details>
<summary><b>AI Research Assistant</b>, University of Toronto (2026)</summary>

- Built the LangChain multi-agent orchestration layer for an LLM courtroom simulator that predicts criminal appeals outcomes
- Developed an eval suite to benchmark AI predictions, token cost, and latency across 1000+ cases; raised accuracy from 41% to 60% through improved JSON parsing and prompt engineering
- Made first-turn responses 3.5× faster by identifying and fixing redundant RAG embeddings at runtime

</details>

<details>
<summary><b>Software Engineering Intern</b>, Blue Marble Academy (2026)</summary>

- Shipped an AI-powered question generator for STEM subjects, with data validation & fallbacks (Azure OpenAI)
- Implemented private share links and one-click copying for 6 types of artifacts, enforcing access control (Azure Cosmos DB, MSAL)

</details>

<details>
<summary><b>Data & AI Engineering Intern</b>, Reframe Marketing (2025 – 2026)</summary>

- Cut manual analysis time from 2+ hrs → 3 min by building a data pipeline for local LLMs (Ollama)
- Analyzed documents up to 50 pages with vision and OCR handling, created an insights visualization dashboard

</details>

<br clear="right">

### Technical Skills

**Languages**: Python, Java, TypeScript, JavaScript, SQL<br>
**Frameworks & APIs**: React, Next.js, FastAPI, REST APIs<br>
**Data & Services**: PostgreSQL, Cosmos DB, Qdrant<br>
**Cloud & Tools**: AWS S3, Azure, Cloud GPUs, Vercel, Docker, Linux, Bash, GitHub Actions (CI/CD), Git<br>
**AI & LLM**: PyTorch, vLLM, GRPO/RL, LoRA, Quantization, Speculative Decoding, LangGraph, MCP, RAG, DSPy
