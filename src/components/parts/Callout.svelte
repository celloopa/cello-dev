<script lang="ts">
  let { source = 'parts-page' }: { source?: string } = $props();
  let made = $state(false);
</script>
<div class="callout-demo">
  <span class="chip chip--ai">AI version</span>
  <div class="callout callout--ai">
    <svg class="callout-mark" width="24" height="24" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3 14V6C3 3.5 4.5 2 7 2H9L13 6V14L10.5 12.5L8 14L5.5 12.5ZM9 2.9V6H12.1Z" /></svg>
    <div class="callout-text">
      <p><strong>Tailor my resume</strong></p>
      <p>For Fernwood Commerce, from your Design Engineer resume.</p>
      <button type="button" class="primary interactive-only" disabled={made} onclick={() => made = true}>Tailor my resume</button>
    </div>
  </div>
  <p class="specimen-hint" role="status" aria-live="polite">{made ? 'Demo ready. No AI request was made.' : 'Demo only. No AI request is made.'}</p>
  <button type="button" class="interactive-only specimen-reset" data-action="part-reset" data-cta="part-replay" data-cta-source={source} onclick={() => made = false}>Reset</button>
</div>
