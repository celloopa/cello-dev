// Page-local host: synthetic decisions never call a service or persist across visits.
export function createDemoProposalAdapter(proposal, capabilities, reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
  let current = proposal;
  async function update(id, state) {
    if (id !== current.id) throw new Error('Unknown demo proposal');
    if (!reducedMotion()) await new Promise(resolve => setTimeout(resolve, 400));
    const { decidedAt, decidedBy, receipt, ...pending } = current;
    current = { ...pending, state, revision: current.revision + 1,
      ...(state === 'pending' ? {} : { decidedAt: new Date().toISOString(), decidedBy: 'demo-visitor' }),
    };
    return current;
  }
  return { ...capabilities,
    decide: (id, decision) => update(id, decision === 'keep' ? 'kept' : 'rejected'),
    undo: id => update(id, 'pending'),
  };
}
