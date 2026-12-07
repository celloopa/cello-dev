<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import { DECLINE, JOB, PERSON, RESUME, WORDS } from '@/lib/parts/demo';
  import { shatter } from '@/lib/parts/shatter';
  let { source = 'parts-page', compact = false }: { source?: string; compact?: boolean } = $props();
  const end = RESUME.findIndex((l, i) => i > 0 && l.kind === 'role' && RESUME.slice(0, i).some(x => x.kind === 'role'));
  const lines = RESUME.slice(0, compact ? 4 : end).filter((line, i) => i !== DECLINE && (!compact || !['contact', 'head'].includes(line.kind)));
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
  {#if !compact}<span class="lp-proof-for"><b>For</b> {JOB.company}</span>{/if}
  <div class="lp-proof-page" bind:this={page} role="group" aria-label={`Example resume for ${PERSON.name}`}>
    <div class="lp-proof-sheet">
      <p class="paper-demo-label">Made-up résumé</p>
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
    <span class="proposal-status" role="status" aria-live="polite" aria-atomic="true">
      {#if decision === 'pending'}<mark>{WORDS.review.proposal}</mark>{' '}<span>{WORDS.review.changes(shown, 0)}{compact ? ' shown' : ''}</span>{:else if decision === 'kept'}Changes kept.{:else}Original restored.{/if}
    </span>
    <span class="lp-proof-btns interactive-only">
      {#if decision === 'pending'}<button type="button" data-action="part-reject" onclick={() => decide('rejected')}>{WORDS.review.reject}</button>{/if}
      <button bind:this={primary} type="button" class:primary={decision === 'pending'} class:specimen-reset={decision !== 'pending'} data-action="part-keep" data-cta={decision === 'pending' ? undefined : 'part-replay'} data-cta-source={source} onclick={() => decision === 'pending' ? decide('kept') : replay()}>{decision === 'pending' ? WORDS.review.keep : 'Reset'}</button>
    </span>
  </div>
  {#if !compact}<p class="specimen-hint">Try Keep or Reject. This is a demo.</p>{/if}
</div>
