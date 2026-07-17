# llm-evaluations

Evaluate the quality of answers from an LLM/RAG assistant using GitHub's pull
request review machinery. You paste a prompt and the answer you got; a colleague
reviews it like a code change and rates its quality.

## How it works

```
You submit an        A GitHub Action        Your colleague          You merge to
issue form     ──▶   opens a PR with   ──▶   reviews the answer ──▶  archive the
(prompt + answer)    the answer as a         line-by-line and        evaluation
                     new file + tags         approves / requests
                     the reviewer            changes
```

1. **Submit** — open a new issue and pick the **LLM Answer Evaluation** form.
   Paste the prompt, paste the answer, name the AI tool, and enter the GitHub
   username of the colleague who should review it.
2. **Auto-PR** — the `Create evaluation PR` workflow parses your submission,
   writes it to `evaluations/<date>-issue-<n>-<tool>.md`, opens a pull request,
   requests your reviewer, and closes the original issue with a link to the PR.
3. **Review** — because the answer is a brand-new file, the whole answer shows as
   green additions, so the reviewer can comment on **any line**. They work the
   checklist in the PR body, then **Approve** (passed) or **Request changes**
   (failed).
4. **Archive** — merging the PR records the evaluation permanently in
   `evaluations/`, searchable and greppable forever.

## Why a pull request?

A PR already is a "rate this" workflow. It gives you, for free: tagging a
reviewer, line-level comments on the answer, an approve / request-changes
verdict, threaded discussion, notifications, and a permanent record. This repo is
just the thin frame that feeds an LLM answer into that machinery.

## What's in here

| Path | Purpose |
|------|---------|
| `.github/ISSUE_TEMPLATE/evaluation.yml` | The submission form (input). |
| `.github/ISSUE_TEMPLATE/config.yml` | Disables blank issues, links to docs. |
| `.github/workflows/create-evaluation-pr.yml` | Turns a submission into a PR. |
| `.github/PULL_REQUEST_TEMPLATE.md` | Review checklist for manual PRs. |
| `scripts/build-evaluation.mjs` | Builds the evaluation Markdown file. |
| `evaluations/` | The archive of reviewed answers. |

## One-time repo settings

For the workflow to open PRs, enable in **Settings → Actions → General**:

- **Workflow permissions** → *Read and write permissions*.
- **Allow GitHub Actions to create and approve pull requests** → ✅ checked.

The reviewer you name must have access to this repository (a collaborator), or
GitHub can't request their review.

## Extending it later

- **Structured scoring** — add per-dimension 1–5 score fields and have an Action
  parse them from a merged evaluation's front-matter into a rating.
- **Dashboard** — a scheduled Action can aggregate the front-matter across merged
  files into pass-rate-per-tool / common-failure-category stats.
- **Nicer input** — replace the issue form with a custom web page authed via a
  GitHub App / OAuth if you outgrow the built-in form UI.
