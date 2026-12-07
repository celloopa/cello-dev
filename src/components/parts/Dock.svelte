<script lang="ts">
  import { LETTER } from '@/lib/parts/demo';
  let { source = 'parts-page' }: { source?: string } = $props();
  const items = [
    { key: 'opening', label: 'Opening', line: { text: LETTER[0], after: 'Dear Fernwood Commerce hiring team,' }, count: 1 },
    { key: 'paragraph', label: 'Why Fernwood', line: { text: LETTER[1], after: LETTER[2] }, count: 2 },
  ];
  let declined = $state<string[]>([]);
  let open = $state(false);
  let focus = $state<string | null>(null);
  let kept = $state(false);
  let announcement = $state('Proposal: 3 changes');
  const active = $derived(items.find(item => item.key === focus));
  function change(key: string, undo = false) {
    declined = undo ? declined.filter(k => k !== key) : [...declined.filter(k => k !== key), key];
    kept = false;
    const label = items.find(item => item.key === key)!.label;
    announcement = `${label}: ${undo ? 'changes restored.' : 'changes declined.'}`;
  }
  function reset() { declined = []; kept = false; focus = null; open = false; announcement = 'Proposal: 3 changes'; }
</script>

<div class="dock-demo">
  <div class="dock-document" role="group" aria-label="Proposed cover-letter changes">
    <p class="paper-demo-label">Made-up cover letter</p>
    {#each items as item}
      <div class="dock-line">
        <strong>{item.label}</strong>
        <button type="button" class="line-preview" onmouseenter={() => focus = item.key} onfocus={() => focus = item.key} onclick={() => focus = item.key} aria-pressed={focus === item.key}>
          {#if !kept && !declined.includes(item.key)}<mark>{item.line.after}</mark>{:else}{declined.includes(item.key) ? item.line.text : item.line.after}{/if}
        </button>
      </div>
    {/each}
  </div>
  <section class="review-dock" aria-label="Review proposal">
    <!-- Reserved upper space keeps the main row stationary, including at 200% text. -->
    <div class="dock-upper">
      {#if active}
        <div class="review-dock-focus">
          <strong>{active.label}</strong>
          <p><del>{active.line.text}</del></p>
          <p>{active.line.after}</p>
          <button type="button" class="interactive-only" onclick={() => change(active.key, declined.includes(active.key))}>{declined.includes(active.key) ? 'Undo' : 'Decline'}</button>
        </div>
      {/if}
      <div class="review-dock-more" hidden={!open}>
        <ul class="review-dock-sections">
          {#each items as item}
            <li><span><strong>{item.label}</strong><br />{item.count} {item.count === 1 ? 'change' : 'changes'}{declined.includes(item.key) ? ', declined' : ''}</span><button type="button" class="interactive-only" onclick={() => change(item.key, declined.includes(item.key))}>{declined.includes(item.key) ? 'Undo' : 'Decline'}</button></li>
          {/each}
        </ul>
      </div>
    </div>
    <div class="review-dock-main">
      <p aria-live="polite" aria-atomic="true">{announcement}</p>
      <div class="dock-actions interactive-only">
        <button type="button" aria-expanded={open} onclick={() => open = !open}>By section (2)</button>
        <button type="button" class="primary" disabled={kept} onclick={() => { kept = true; announcement = 'Changes kept.'; }}>Keep</button>
      </div>
    </div>
  </section>
  <button type="button" class="interactive-only specimen-reset" data-action="part-reset" data-cta="part-replay" data-cta-source={source} onclick={reset}>Reset</button>
</div>
