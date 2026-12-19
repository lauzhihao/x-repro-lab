import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { LAB_ROOT, loadLocalConfig, proxyEnv } from './config.mjs';
import { sanitizeText, sanitizeRunDir, auditTexts, auditGitStaged } from './privacy_guard.mjs';
import { appendEvent, appendHistory, loadMeta, saveMeta } from './trace.mjs';
import { draftQuote } from './quote_drafter.mjs';
import { enqueueLabQuote } from './xops_bridge.mjs';

function verdictLabel(status, verdict) {
  if (status === 'timed_out') return 'timed-out';
  if (status === 'cancelled') return 'cancelled';
  if (status === 'failed') return 'failed';
  if (verdict === 'verified_with_numbers' || verdict === 'verified') return 'verified';
  if (verdict === 'repro_with_gotcha' || verdict === 'gotcha') return 'gotcha';
  if (verdict === 'debunked') return 'debunked';
  return 'plain-pass';
}

export function buildIssueMarkdown({ meta, jevData, planMd, executionMd, resultData, quoteDraftText = '', repo }) {
  const f = jevData?.fact_card || {};
  const gate = jevData?.gate || {};
  const post = jevData?.post || {};
  const slots = gate.slots || [];
  const postTitle = meta.title || f.title_en || f.title_zh || f.claimed_artifact || meta.run_id;
  const runUrlBase = `https://github.com/${repo}/blob/main/runs/${meta.run_id}`;

  const lines = [];
  lines.push(`# ${postTitle}`);
  lines.push('');
  lines.push(`- **Run ID (\`run_id\`)**: \`${meta.run_id}\``);
  lines.push(`- **Final Status**: \`${meta.status}\` (verdict: \`${resultData?.verdict || meta.status}\`)`);
  lines.push(`- **Original Post**: ${post.url || meta.post_url || ''}`);
  const authorHandle = String(post.author || meta.post_author || '').replace(/^@/, '').trim();
  lines.push(`- **Author**: ${authorHandle ? `[@${authorHandle}](https://x.com/${authorHandle})` : 'unknown'}`);
  lines.push(`- **Topic**: ${postTitle}`);
  lines.push(`- **Execution Node**: \`${meta.node || f.proposed_node || 'ubuntu_rtx5060'}\``);
  lines.push(`- **SLA Timing**: Decided \`${meta.decided_at}\` -> Finished \`${meta.finished_at}\` (**${meta.elapsed_minutes ?? '?'} min** / ${meta.sla_minutes || 120} min cap)`);
  lines.push('');

  lines.push('## 1. JEV Gate Decision');
  lines.push('');
  lines.push(`- **Model**: \`${gate.model || 'jev-1.14.0'}\` | **Thresholds**: positive \`>= ${gate.yes_threshold ?? 0.7}\`, blocker \`<= ${gate.no_threshold ?? 0.3}\` (unsure band \`0.30~0.70\` rejected)`);
  lines.push(`- **Verdict**: \`${gate.verdict || 'GO'}\` (\`${gate.reason || ''}\`)`);
  if (f.claimed_artifact) lines.push(`- **Target Artifact**: \`${f.claimed_artifact}\` (${f.artifact_type || 'unknown'})`);
  if (f.verification_goal_en) lines.push(`- **Verification Goal**: ${f.verification_goal_en}`);
  lines.push('');
  if (slots.length) {
    lines.push('| Slot | Role | Check | Threshold | Score | Result |');
    lines.push('|:-----|:-----|:------|:----------|------:|:-------|');
    for (const s of slots) {
      const checkDesc = String(s.question || s.label_zh || s.id).replace(/\|/g, '\\|');
      lines.push(`| \`${s.id}\` | ${s.role === 'positive' ? 'Positive' : 'Blocker'} | ${checkDesc} | ${s.expected} | ${s.score !== null ? s.score.toFixed(2) : 'null'} | ${s.passed ? 'PASS' : 'FAIL'} (${s.zone}) |`);
    }
    lines.push('');
  }

  lines.push('## 2. Execution Plan');
  lines.push('');
  lines.push((planMd || '(No standalone plan generated; see execution log below)').trim());
  lines.push('');

  lines.push('## 3. Execution Log & Self-Healing');
  lines.push('');
  lines.push((executionMd || '(Run ended before a full execution log was written; see replay trace)').trim());
  lines.push('');

  const screenshots = meta.screenshots || [];
  if (screenshots.length) {
    lines.push('### Screenshots');
    lines.push('');
    for (const sc of screenshots) {
      lines.push(`![${sc}](${runUrlBase}/screenshots/${encodeURIComponent(sc)}?raw=1)`);
    }
    lines.push('');
  }

  lines.push(`- Full replay trace: [events.jsonl](${runUrlBase}/events.jsonl)`);
  lines.push('');

  lines.push('## 4. Results & Benchmarks');
  lines.push('');
  if (resultData) {
    const overview = resultData.what_it_does_en || resultData.what_it_does_zh;
    if (overview) lines.push(`- **Project Overview**: ${overview}`);
    lines.push(`- **Reproducible / Runnable**: \`${resultData.matches_claim === true ? 'Yes (Verified)' : resultData.matches_claim === false ? 'No (Discrepancy / Failed)' : 'Incomplete'}\``);
    lines.push(`- **Summary**: ${resultData.summary_en || resultData.summary_zh || resultData.summary || ''}`);
    if (Array.isArray(resultData.highlights) && resultData.highlights.length) {
      lines.push('');
      lines.push('### Highlights');
      for (const h of resultData.highlights) lines.push(`- ${h}`);
    }
    if (Array.isArray(resultData.metrics) && resultData.metrics.length) {
      lines.push('');
      lines.push('| Metric | Claimed | Observed | Notes |');
      lines.push('|:-------|:--------|:---------|:------|');
      for (const m of resultData.metrics) {
        lines.push(`| ${m.name || ''} | ${m.claimed || '-'} | ${m.observed || '-'} | ${m.note || ''} |`);
      }
    }
    if (Array.isArray(resultData.self_healing_events) && resultData.self_healing_events.length) {
      lines.push('');
      lines.push('### Self-Healing Fixes');
      for (const sh of resultData.self_healing_events) {
        lines.push(`- ${typeof sh === 'string' ? sh : `${sh.issue || ''}: ${sh.fix || ''} -> ${sh.outcome || ''}`}`);
      }
    }
    if (Array.isArray(resultData.gotchas) && resultData.gotchas.length) {
      lines.push('');
      lines.push('### Setup Caveats & Gotchas');
      for (const g of resultData.gotchas) lines.push(`- ${g}`);
    }
    const quoteBody = quoteDraftText || resultData.quote_candidate_en || resultData.quote_candidate_zh || '';
    if (quoteBody) {
      lines.push('');
      lines.push('### Quote Tweet Draft');
      for (const l of String(quoteBody).split('\n')) {
        lines.push(`> ${l}`);
      }
    }
  } else {
    lines.push(`- Run ended with status \`${meta.status}\` (reason: \`${meta.error || meta.cancel_reason || 'unknown'}\`); sandbox cleaned with zero residue.`);
  }

  return lines.join('\n') + '\n';
}

function ensureLabels(repo, labels, env) {
  for (const label of labels) {
    spawnSync('gh', ['label', 'create', label, '--repo', repo, '--force'], { encoding: 'utf8', env, timeout: 10000 });
  }
}

export async function publishRun(runDir, { dry = false } = {}) {
  const local = loadLocalConfig();
  const repo = local.github_repo || 'lauzhihao/x-repro-lab';
  const meta = loadMeta(runDir);
  const readOptJson = (name) => {
    const p = path.join(runDir, name);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  };
  const readOptText = (name) => {
    const p = path.join(runDir, name);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  };

  const scDir = path.join(runDir, 'screenshots');
  if (fs.existsSync(scDir)) {
    meta.screenshots = fs.readdirSync(scDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  } else {
    meta.screenshots = [];
  }
  saveMeta(runDir, meta);

  const jevData = readOptJson('jev.json');
  const resultData = readOptJson('result.json');

  // 1. Scrub all text files under runDir and build scrubbed issue body
  sanitizeRunDir(runDir);
  const rawBody = buildIssueMarkdown({
    meta: loadMeta(runDir),
    jevData: readOptJson('jev.json'),
    planMd: readOptText('plan.md'),
    executionMd: readOptText('execution.md'),
    resultData: readOptJson('result.json'),
    quoteDraftText: readOptText('quote_draft.txt'),
    repo,
  });
  const issueBody = sanitizeText(rawBody);
  const bodyFile = path.join(runDir, 'issue_body.md');
  fs.writeFileSync(bodyFile, issueBody, 'utf8');

  const safeTitle = sanitizeText(meta.title || jevData?.fact_card?.title_en || jevData?.fact_card?.title_zh || meta.run_id).replace(/\s+/g, ' ').trim().slice(0, 120);
  const vLabel = verdictLabel(meta.status, resultData?.verdict);
  const labels = ['lab-run', vLabel];
  if (meta.node) labels.push(String(meta.node).replace(/_/g, '-'));

  // 2. Hard fail-closed audit before ANY git commit or GitHub call
  auditTexts({ issue_title: safeTitle, issue_body: issueBody });
  if (dry) {
    return { dry: true, title: safeTitle, labels, bodyFile };
  }

  const env = proxyEnv();
  const runRel = `runs/${meta.run_id}`;
  // Clear any stale staged paths under runs/ from prior failed runs so one failure never blocks subsequent runs
  try {
    execFileSync('git', ['-C', LAB_ROOT, 'reset', 'HEAD', '--', 'runs/'], { encoding: 'utf8', stdio: 'pipe' });
  } catch {}
  try {
    execFileSync('git', ['-C', LAB_ROOT, 'add', '--', runRel], { encoding: 'utf8' });
    auditGitStaged(LAB_ROOT, runRel);

    const staged = execFileSync('git', ['-C', LAB_ROOT, 'diff', '--cached', '--name-only', '--', runRel], { encoding: 'utf8' }).trim();
    if (staged) {
      execFileSync(
        'git',
        ['-C', LAB_ROOT, '-c', 'commit.gpgsign=false', 'commit', '--only', '-m', `lab: record ${meta.run_id} (${vLabel})`, '--', runRel],
        { encoding: 'utf8' }
      );
      execFileSync('git', ['-C', LAB_ROOT, 'push', 'origin', 'HEAD:main'], { encoding: 'utf8', env, timeout: 60000 });
    }
  } catch (gitErr) {
    try {
      execFileSync('git', ['-C', LAB_ROOT, 'reset', 'HEAD', '--', runRel], { encoding: 'utf8', stdio: 'pipe' });
    } catch {}
    throw gitErr;
  }

  ensureLabels(repo, labels, env);
  const res = spawnSync(
    'gh',
    ['issue', 'create', '--repo', repo, '--title', safeTitle, '--body-file', bodyFile, ...labels.flatMap((l) => ['--label', l])],
    { encoding: 'utf8', env, timeout: 30000 }
  );
  if (res.status !== 0) {
    throw new Error(`gh issue create failed: ${(res.stderr || res.stdout || '').slice(0, 400)}`);
  }
  const issueUrl = (res.stdout || '').trim().split('\n').pop().trim();
  const numMatch = issueUrl.match(/\/issues\/(\d+)/);
  const issueNumber = numMatch ? Number(numMatch[1]) : null;

  // 3. For positive completed runs, draft an enthusiastic follower-facing Quote referencing the real Issue URL
  let quoteDraft = null;
  let enqueued = null;
  if (meta.status === 'completed' && resultData && issueUrl) {
    try {
      quoteDraft = redraftQuote(runDir, { issueUrl, issueNumber });
    } catch (qErr) {
      appendEvent(runDir, meta.run_id, { type: 'quote_draft_warn', error: String(qErr?.message || qErr) });
    }
    if (quoteDraft && local.auto_publish_quote === true) {
      try {
        enqueued = await enqueueLabQuote({ runDir, meta: loadMeta(runDir), jevData, issueUrl, quoteDraft });
        appendEvent(runDir, meta.run_id, { type: 'quote_enqueued', ...enqueued });
      } catch (eqErr) {
        appendEvent(runDir, meta.run_id, { type: 'quote_enqueue_warn', error: String(eqErr?.message || eqErr) });
      }
    }
  }

  if (['failed', 'timed_out', 'cancelled'].includes(meta.status) && issueNumber) {
    spawnSync(
      'gh',
      ['issue', 'close', String(issueNumber), '--repo', repo, '--comment', `Run \`${meta.run_id}\` ended with status \`${meta.status}\`; sandbox cleaned with zero residue.`],
      { encoding: 'utf8', env, timeout: 20000 }
    );
  }

  appendEvent(runDir, meta.run_id, { type: 'published', issue_url: issueUrl, issue_number: issueNumber, labels, quote_drafted: !!quoteDraft, quote_enqueued: !!enqueued?.queued });
  appendHistory({ run_id: meta.run_id, post_url: meta.post_url || jevData?.post?.url || '', status: meta.status, verdict: vLabel, node: meta.node, issue_url: issueUrl, issue_number: issueNumber, title: safeTitle, quote_drafted: !!quoteDraft, quote_enqueued: !!enqueued?.queued });
  return { issue_url: issueUrl, issue_number: issueNumber, title: safeTitle, labels, quote_draft: quoteDraft, enqueued };
}

export function redraftQuote(runDir, { issueUrl = '', issueNumber = null } = {}) {
  const local = loadLocalConfig();
  const repo = local.github_repo || 'lauzhihao/x-repro-lab';
  const meta = loadMeta(runDir);
  const readOptJson = (name) => {
    const p = path.join(runDir, name);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  };
  const readOptText = (name) => {
    const p = path.join(runDir, name);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  };

  const jevData = readOptJson('jev.json');
  const resultData = readOptJson('result.json');
  const quoteDraft = draftQuote({
    post: jevData?.post,
    factCard: jevData?.fact_card,
    resultData,
    issueUrl,
  });
  if (!quoteDraft) return null;

  fs.writeFileSync(path.join(runDir, 'quote_draft.txt'), quoteDraft + '\n', 'utf8');
  const bodyFile = path.join(runDir, 'issue_body.md');
  const updatedBody = sanitizeText(buildIssueMarkdown({
    meta,
    jevData,
    planMd: readOptText('plan.md'),
    executionMd: readOptText('execution.md'),
    resultData,
    quoteDraftText: quoteDraft,
    repo,
  }));
  fs.writeFileSync(bodyFile, updatedBody, 'utf8');
  auditTexts({ issue_body: updatedBody, quote_draft: quoteDraft });

  const env = proxyEnv();
  execFileSync('git', ['-C', LAB_ROOT, 'add', '--', `runs/${meta.run_id}/quote_draft.txt`, `runs/${meta.run_id}/issue_body.md`], { encoding: 'utf8' });
  auditGitStaged(LAB_ROOT);
  const staged = execFileSync('git', ['-C', LAB_ROOT, 'diff', '--cached', '--name-only'], { encoding: 'utf8' }).trim();
  if (staged) {
    execFileSync('git', ['-C', LAB_ROOT, 'commit', '-m', `lab: update quote draft for ${meta.run_id}`], { encoding: 'utf8' });
    execFileSync('git', ['-C', LAB_ROOT, 'push', 'origin', 'HEAD:main'], { encoding: 'utf8', env, timeout: 60000 });
  }
  if (issueNumber) {
    const editRes = spawnSync('gh', ['issue', 'edit', String(issueNumber), '--repo', repo, '--body-file', bodyFile], { encoding: 'utf8', env, timeout: 25000 });
    if (editRes.status !== 0) {
      throw new Error(`gh issue edit failed: ${(editRes.stderr || editRes.stdout || '').slice(0, 300)}`);
    }
  }
  return quoteDraft;
}
