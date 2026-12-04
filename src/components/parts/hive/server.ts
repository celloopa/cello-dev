// Server-only: fixture records and stylesheet text never enter an island bundle.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProposalCard, ChangeSummary, ClarifyPrompt, AIStatus, NumberTicker, Sparkline, Progress } from '@cello-kit/ui';
import { statusTilesHtml } from '@cello-kit/ui/status-tiles';
import {
  proposalCardDefault, proposalCardAdapterNoop, changeSummaryDefault,
  clarifyPromptDefault, clarifyPromptAdapterNoop, aiStatusDefault,
  statusTilesDefault, sparklineDefault, numberTickerDefault, progressDefault,
} from '@cello-kit/ui/fixtures';
import tokenCss from '@cello-kit/tokens/tokens.css?raw';
import proposalCss from '@cello-kit/ui/proposal.css?inline';
import changesCss from '@cello-kit/ui/change-summary.css?inline';
import clarifyCss from '@cello-kit/ui/clarify.css?inline';
import aiCss from '@cello-kit/ui/ai-status.css?inline';
import statusCss from '@cello-kit/ui/status-tiles.css?inline';
import sparklineCss from '@cello-kit/ui/sparkline.css?inline';
import tickerCss from '@cello-kit/ui/number-ticker.css?inline';
import progressCss from '@cello-kit/ui/progress.css?inline';
import type { HiveSlug } from '@/data/parts';

export const proposalFixture = {
  ...proposalCardDefault,
  proposal: { ...proposalCardDefault.proposal, destination: {
    ...proposalCardDefault.proposal.destination,
    label: 'Planner · Today', // The planner name is private; keep this public demo generic.
  } },
};
// Transport only fields the screen reads; the internal destination kind stays server-side.
export const publicProposal = { ...proposalFixture.proposal, destination: { label: proposalFixture.proposal.destination.label } };
export const proposalCapabilities = { canDecide: proposalCardAdapterNoop.canDecide, canUndo: proposalCardAdapterNoop.canUndo };
export { changeSummaryDefault, clarifyPromptDefault, aiStatusDefault, sparklineDefault, numberTickerDefault, progressDefault };

// Keep the actual vendored values, but publish only these two app modes. CSS follows
// html's theme before JS and with JS disabled; data-kit-mode is also synced by the theme toggle.
function roles(selector: string) {
  const rule = tokenCss.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]+)\\}`));
  if (!rule) throw new Error(`Missing kit roles: ${selector}`);
  return rule[1];
}
export const hiveTokens = `.hive-stage{${roles(':root')}${roles('[data-kit-mode="hive-dusk-light"]')}}html[data-theme="dark"] .hive-stage{${roles('[data-kit-mode="hive-dusk-dark"]')}}`;
export const hiveCss: Record<HiveSlug, string> = {
  'proposal-card': proposalCss, 'change-summary': changesCss, 'clarify-prompt': clarifyCss,
  'ai-status': aiCss, 'status-tiles': statusCss, sparkline: sparklineCss,
  'number-ticker': tickerCss, progress: progressCss,
};

// The kit's navigation has no destination in this gallery. Unwrap it at build time.
export const statusHtml = `<div class="hive-status">${statusTilesHtml(statusTilesDefault)
  .replace(/<a\b[^>]*>/g, '<div class="hive-status-content">').replace(/<\/a>/g, '</div>')}</div>`;
export const hiveStills: Record<HiveSlug, () => string> = {
  'proposal-card': () => renderToStaticMarkup(createElement(ProposalCard, { ...proposalFixture, adapter: proposalCardAdapterNoop })),
  'change-summary': () => renderToStaticMarkup(createElement(ChangeSummary, changeSummaryDefault)),
  'clarify-prompt': () => renderToStaticMarkup(createElement(ClarifyPrompt, { ...clarifyPromptDefault, adapter: clarifyPromptAdapterNoop })),
  'ai-status': () => renderToStaticMarkup(createElement(AIStatus, aiStatusDefault)),
  'status-tiles': () => statusHtml,
  sparkline: () => renderToStaticMarkup(createElement(Sparkline, sparklineDefault)),
  'number-ticker': () => renderToStaticMarkup(createElement(NumberTicker, { ...numberTickerDefault, countIn: false })),
  progress: () => renderToStaticMarkup(createElement(Progress, { ...progressDefault, fillIn: false })),
};
