import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadLocalConfig, proxyEnv } from './config.mjs';
import { sanitizeText, auditTexts } from './privacy_guard.mjs';

const SAGY = path.join(os.homedir(), '.local/bin/sagy');
const POSITIVE_VERDICTS = new Set(['verified_with_numbers', 'verified', 'repro_with_gotcha', 'gotcha', 'plain_pass']);
const QA_PHRASING = /(?:实测可复现|经核实|确有其事|确有引用|符合预期|verified reproducible|\bconfirmed\b|claims check out)/i;

export function xWeightedLength(text) {
  const noUrl = String(text || '').replace(/https?:\/\/\S+/g, 'X'.repeat(23));
  let total = 0;
  for (const ch of noUrl) {
    const cp = ch.codePointAt(0);
    total += cp <= 0x10FF ? 1 : 2;
  }
  return total;
}

function isChineseDominant(post, factCard) {
  const sample = `${post?.text || ''}\n${post?.title || ''}\n${factCard?.title_zh || ''}`;
  const cjkCount = (sample.match(/[\u4e00-\u9fff]/g) || []).length;
  const postText = String(post?.text || '').trim();
  const postCjk = (postText.match(/[\u4e00-\u9fff]/g) || []).length;
  if (postText.length > 0) return postCjk >= 4;
  return cjkCount >= 4;
}

export function draftQuote({ post = {}, factCard = {}, resultData = {}, issueUrl = '' } = {}) {
  if (!resultData || !POSITIVE_VERDICTS.has(resultData.verdict) || resultData.matches_claim === false) {
    return null;
  }

  const outputLang = String(loadLocalConfig().output_language || 'en').toLowerCase();
  const zh = outputLang === 'auto' ? isChineseDominant(post, factCard) : outputLang === 'zh';

  const origJson = JSON.stringify({
    author: post.author || '',
    title: zh ? (factCard.title_zh || factCard.title_en || post.title || '') : (factCard.title_en || factCard.title_zh || post.title || ''),
    artifact: factCard.claimed_artifact || '',
    text: String(post.text || '').slice(0, 1200),
  });

  const realResultJson = JSON.stringify({
    what_it_does: resultData.what_it_does_en || resultData.what_it_does_zh || '',
    summary: resultData.summary_en || resultData.summary_zh || resultData.summary || '',
    highlights: resultData.highlights || [],
    metrics: resultData.metrics || [],
    gotchas: resultData.gotchas || [],
  });

  const prompt = zh
    ? [
        '你是一个喜欢折腾并测评开源 GitHub 项目的开发者博主。你刚刚亲自把下面这个开源项目拉进本地/远程沙箱容器部署跑通，现在想转引（Quote Tweet）原作者的推文，用肯定、赞叹、同频安利的语气分享给你的粉丝。',
        '',
        '写作要求：',
        '- 原帖是中文，请用自然地道的中文口语写 1–2 句（75–125 字，加上结尾引导语后仍在 X 280 权重字符以内），就像你亲手用完后在 X 上热情安利给同行的口吻。',
        '- 第一句必须说人话讲清「给谁用、解决什么具体痛点」；不要以“刚在容器里跑通…”开头。',
        '- 实测数字必须挂钩人话收益；保留真实细节对比与上手避坑；严禁编造数据。',
        '- 严禁查岗/打假/质检腔，严禁 AI 套话，不带 #标签，不放 URL 链接，直接输出正文。',
        '',
        'ORIGINAL_POST:',
        origJson,
        '',
        'REAL_RESULT (ONLY cite facts observed here):',
        realResultJson,
      ].join('\n')
    : [
        'You are a developer who clones, runs, and benchmarks open-source GitHub repos. You just ran the repo below in a sandbox container and want to Quote Tweet the original post for your English-speaking builder audience.',
        '',
        'Writing rules:',
        '- Write 1-2 crisp, natural English sentences (110-205 characters so the final tweet plus footer stays under X\'s 280 limit), like a builder sharing a genuinely useful repo they just tested.',
        '- First sentence must plainly say who it is for and what problem it solves. Do NOT open with "Just ran this in a container..." or drop unexplained internal jargon.',
        '- Tie 1-2 real observed metrics from REAL_RESULT to practical developer impact, and mention 1 concrete setup caveat/gotcha if observed.',
        '- Never fabricate numbers or claims. Every number, version note, and caveat MUST come directly from REAL_RESULT.',
        '- Zero QA/fact-checker tone (never say "verified reproducible", "confirmed", or "claims check out").',
        '- Zero em-dashes (—), zero #hashtags, zero URLs in the body (the GitHub test log URL is appended automatically as the footer), zero quotes around the output, and zero AI clichés ("game changer", "delve", "seamless", "revolutionary", "unlock", "paradigm"). Output ONLY the tweet text.',
        '',
        'ORIGINAL_POST:',
        origJson,
        '',
        'REAL_RESULT (ONLY cite facts observed here):',
        realResultJson,
      ].join('\n');

  const runModel = (promptText) => {
    const r = spawnSync(
      SAGY,
      ['auto', '-p', promptText, '--model', 'Gemini Helium (Medium)', '--disable-slash-commands', '--print-timeout', '120s'],
      { cwd: os.tmpdir(), env: proxyEnv(), encoding: 'utf8', timeout: 140000, maxBuffer: 4 * 1024 * 1024 }
    );
    if (r.error || r.status !== 0) {
      throw new Error(`sagy quote drafter failed (exit=${r.status}): ${(r.stderr || r.stdout || r.error?.message || '').slice(-400)}`);
    }
    const rawLines = String(r.stdout || '')
      .split('\n')
      .filter((l) => !/^\[sagy\]\s+/i.test(l.trim()));
    let out = rawLines.join(' ').replace(/\r?\n+/g, ' ').replace(/^["'“”「」]+|["'“”「」]+$/g, '').trim();
    if (!zh) out = out.replace(/\s*[—–]+\s*/g, ', ');
    return sanitizeText(out);
  };

  let body = runModel(prompt);
  if (!body) throw new Error('quote_drafter produced empty output');

  const footer = issueUrl ? (zh ? `\n\n完整实测日志与踩坑：${issueUrl}` : `\n\nFull test log & gotchas: ${issueUrl}`) : '';
  let fullDraft = `${body}${footer}`;
  if (xWeightedLength(fullDraft) > 280) {
    const shortenPrompt = zh
      ? `${prompt}\n\n【字数超限重试】：你上一版正文长度导致加上引导语后超过 X 平台 280 权重字符上限。请把正文精简到 100 字以内（约 200 权重字符内），同时保留核心定位、1–2 个关键实测数字和真实避坑点。\n上一版：\n${body}`
      : `${prompt}\n\n[LENGTH RETRY]: Your previous draft exceeded X's 280-character limit once the footer was added. Tighten the body to under 185 characters while keeping who it is for, 1-2 real metrics, and the key gotcha.\nPrevious draft:\n${body}`;
    const shorter = runModel(shortenPrompt);
    if (shorter) {
      body = shorter;
      fullDraft = `${body}${footer}`;
    }
  }

  if (QA_PHRASING.test(body)) {
    throw new Error(`quote_drafter emitted disallowed QA phrasing: ${body}`);
  }
  if (xWeightedLength(fullDraft) > 280) {
    throw new Error(`quote_drafter exceeded X 280 weighted limit (${xWeightedLength(fullDraft)}): ${fullDraft}`);
  }

  auditTexts({ quote_draft: fullDraft });
  return fullDraft;
}
