import { ClarifyPrompt } from '../../../../vendor/cello-kit/ui/dist/clarify/ClarifyPrompt.js';
import { clarifyPromptAdapterNoop } from '@cello-kit/ui/fixtures';

export default function Clarify(props) {
  return <ClarifyPrompt {...props} adapter={clarifyPromptAdapterNoop} />;
}
