import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDemoProposalAdapter } from '../src/components/parts/hive/proposal-demo.mjs';
import { createProposalStore, viewOf } from '../vendor/cello-kit/ui/dist/proposal/state.js';

const proposal = { id: 'synthetic-proposal', revision: 1, state: 'pending', summary: 'A made-up task' };
const capabilities = { canDecide: true, canUndo: true };

test('demo host confirms Keep after 400ms, then Undo and Reject advance the revision', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const adapter = createDemoProposalAdapter(proposal, capabilities, () => false);
  const store = createProposalStore(proposal, () => adapter);
  const confirm = async action => {
    store.dispatch({ type: action });
    assert.equal(store.getState().phase, 'deciding');
    t.mock.timers.tick(399);
    await Promise.resolve();
    assert.equal(store.getState().phase, 'deciding');
    t.mock.timers.tick(1);
    await Promise.resolve();
    await Promise.resolve();
    return store.getState();
  };
  const kept = await confirm('keep');
  assert.equal(kept.proposal.state, 'kept');
  assert.equal(kept.proposal.revision, 2);
  assert.equal(kept.proposal.decidedBy, 'demo-visitor');
  assert(!Number.isNaN(Date.parse(kept.proposal.decidedAt)));
  assert.deepEqual(viewOf(kept, capabilities).buttons, ['undo']);
  const pending = await confirm('undo');
  assert.equal(pending.proposal.state, 'pending');
  assert.equal(pending.proposal.revision, 3);
  assert.equal('decidedAt' in pending.proposal, false);
  assert.equal('decidedBy' in pending.proposal, false);
  const rejected = await confirm('reject');
  assert.equal(rejected.proposal.state, 'rejected');
  assert.equal(rejected.proposal.revision, 4);
  assert.equal(viewOf(rejected, capabilities).showEvidence, false);
  const restored = await confirm('undo');
  assert.equal(restored.proposal.state, 'pending');
  assert.equal(restored.proposal.revision, 5);
  assert.deepEqual(proposal, { id: 'synthetic-proposal', revision: 1, state: 'pending', summary: 'A made-up task' });
});

test('reduced-motion host resolves without timers and each page starts fresh', async t => {
  t.mock.method(globalThis, 'setTimeout', () => { throw new Error('Reduced motion must not wait'); });
  const adapter = createDemoProposalAdapter(proposal, capabilities, () => true);
  assert.equal((await adapter.decide(proposal.id, 'keep')).state, 'kept');
  assert.equal((await adapter.undo(proposal.id)).state, 'pending');
  assert.equal((await adapter.decide(proposal.id, 'reject')).state, 'rejected');
  const fresh = createDemoProposalAdapter(proposal, capabilities, () => true);
  assert.equal((await fresh.decide(proposal.id, 'keep')).revision, 2);
});
