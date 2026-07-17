// Turns a parsed evaluation issue form into a Markdown file under evaluations/.
// Runs inside the GitHub Actions runner (real Node), invoked by the workflow.
//
// Inputs (env):
//   ISSUE_JSON   - JSON string of the parsed issue form (from stefanbuck/github-issue-parser)
//   ISSUE_NUMBER - the originating issue number
//   SUBMITTER    - GitHub login of the person who submitted
//
// Outputs (GITHUB_OUTPUT):
//   reviewer - cleaned reviewer username (no leading @)
//   file     - path of the written evaluation file
//   slug     - the file slug

import fs from 'node:fs';

const data = JSON.parse(process.env.ISSUE_JSON || '{}');
const issueNumber = process.env.ISSUE_NUMBER || '0';
const submitter = process.env.SUBMITTER || 'unknown';

const clean = (s) => (s ?? '').toString().trim();
const q = (s) => JSON.stringify(clean(s));

const tool = clean(data.tool) || 'Unknown tool';
const model = clean(data.model);
const knowledgeRepo = clean(data.knowledge_repo);
const reviewer = clean(data.reviewer).replace(/^@/, '');
const prompt = clean(data.prompt);
const answer = clean(data.answer);

const date = new Date().toISOString().slice(0, 10);
const slugBase =
  tool
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'eval';
const slug = `${date}-issue-${issueNumber}-${slugBase}`;

fs.mkdirSync('evaluations', { recursive: true });
const file = `evaluations/${slug}.md`;

const frontMatter = [
  '---',
  `submitted_by: ${submitter}`,
  `tool: ${q(tool)}`,
  `model: ${q(model)}`,
  `knowledge_repo: ${q(knowledgeRepo)}`,
  `reviewers: [${reviewer}]`,
  `source_issue: ${issueNumber}`,
  `date: ${date}`,
  'status: pending',
  '---',
].join('\n');

const contents = `${frontMatter}

## Prompt

${prompt}

## Answer

${answer}
`;

fs.writeFileSync(file, contents);

const out = process.env.GITHUB_OUTPUT;
if (out) {
  fs.appendFileSync(out, `reviewer=${reviewer}\n`);
  fs.appendFileSync(out, `file=${file}\n`);
  fs.appendFileSync(out, `slug=${slug}\n`);
}

console.log(`Wrote ${file} (reviewer: ${reviewer || 'none'})`);
