import { ProposalCard } from '../../../../vendor/cello-kit/ui/dist/proposal/ProposalCard.js';
import { useMemo } from 'react';
import { createDemoProposalAdapter } from './proposal-demo.mjs';

export default function Proposal({ proposal, capabilities }) {
  const adapter = useMemo(() => createDemoProposalAdapter(proposal, capabilities), [proposal, capabilities]);
  return <ProposalCard proposal={proposal} adapter={adapter} />;
}
