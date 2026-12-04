<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import { DECLINE, JOB, RESUME, WORDS } from '@/lib/parts/demo';
  import { shatter } from '@/lib/parts/shatter';
  let { source = 'parts-page' }: { source?: string } = $props();
  const end = RESUME.findIndex((l, i) => i > 0 && l.kind === 'role' && RESUME.slice(0, i).some(x => x.kind === 'role'));
  const lines = RESUME.slice(0, end).filter((_, i) => i !== DECLINE);
  const shown = lines.filter(l => l.after).length;
  let decision = $state<'pending' | 'kept' | 'rejected'>('pending');
  let page: HTMLDivElement;
  let primary: HTMLButtonElement;
  function clearEffects() {
    page?.querySelectorAll('.lp-fx').forEach(layer => {
      layer.getAnimations({ subtree: true }).forEach(a => a.cancel());
      layer.remove();
    });
  }
  async function decide(next: 'kept' | 'rejected') {
    if (decision !== 'pending') return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) shatter(page, page.querySelectorAll('.mk'), next === 'kept' ? 'burst' : 'break');
    decision = next;
    await tick();
    primary.focus({ preventScroll: true });
  }
  function replay() { clearEffects(); decision = 'pending'; }
  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => { if (media.matches) clearEffects(); };
    media.addEventListener('change', settle);
    return () => media.removeEventListener('change', settle);
  });
  onDestroy(clearEffects);
</script>

<div class="lp-proof" role="region" aria-label="Interactive resume demo" data-decision={decision}>
  <span class="lp-proof-for"><b>For</b> {JOB.company}</span>
  <div class="lp-proof-page" bind:this={page} role="group" aria-label="Example resume for Rowan Ellis">
    <div class="lp-proof-sheet">
      {#each lines as line}
        <div class="ln {line.kind}">
          {#if line.after}
            <span class="lp-proof-v" aria-hidden={decision === 'rejected'}>
              {#if decision === 'pending'}<span class="mk">{line.after}</span>{:else}{line.after}{/if}
            </span>
            <span class="lp-proof-v" aria-hidden={decision !== 'rejected'}>{line.text}</span>
          {:else}{line.text}{/if}
        </div>
      {/each}
    </div>
  </div>
  <div class="lp-proof-review">
    <span role="status" aria-live="polite" aria-atomic="true">
      {#if decision === 'pending'}<mark>{WORDS.review.proposal}</mark> {WORDS.review.changes(shown, 0)}{:else if decision === 'kept'}Changes kept.{:else}Original restored.{/if}
    </span>
    <span class="lp-proof-btns interactive-only">
      <button type="button" data-action="part-reject" disabled={decision !== 'pending'} onclick={() => decide('rejected')}>{WORDS.review.reject}</button>
      <button bind:this={primary} type="button" class="primary" data-action="part-keep" data-cta={decision === 'pending' ? undefined : 'part-replay'} data-cta-source={source} onclick={() => decision === 'pending' ? decide('kept') : replay()}>{decision === 'pending' ? WORDS.review.keep : 'Replay'}</button>
    </span>
  </div>
  <p class="specimen-hint">Try Keep or Reject. This is a demo.</p>
</div>
