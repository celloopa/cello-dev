<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { accepts } from '@/lib/parts/accepts';
  let { source = 'parts-page' }: { source?: string } = $props();
  let input: HTMLInputElement;
  let art: HTMLSpanElement;
  let depth = 0;
  let over = $state(false);
  let message = $state('Demo only. Nothing uploads.');
  let animations: Animation[] = [];
  const accept = 'application/pdf,.pdf,.docx,.txt';
  const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  function clear() { animations.forEach(a => a.cancel()); animations = []; }
  function take(files: FileList | null) {
    if (!files?.length) return;
    // Inspect metadata only: never read bytes, create a URL, store or send a file.
    const valid = [...files].some(file => accepts(file, accept));
    message = valid ? 'The file stayed on your device. Nothing uploaded.' : 'Try a PDF, DOCX or TXT file. Nothing uploaded.';
    clear();
    if (valid && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animations = [...art.children].map((sheet, i) => sheet.animate([
        { transform: `translate(${(i - 1) * 26}px, -8px) rotate(${(i - 1) * 15}deg)` },
        { transform: `translate(${(i - 1) * 14}px, 0) rotate(${(i - 1) * 8}deg)` },
      ], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }));
    }
  }
  function reset() { clear(); depth = 0; over = false; message = 'Demo only. Nothing uploads.'; }
  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const settle = () => { if (media.matches) clear(); };
    media.addEventListener('change', settle);
    const miss = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    window.addEventListener('dragover', miss); window.addEventListener('drop', miss);
    return () => { media.removeEventListener('change', settle); window.removeEventListener('dragover', miss); window.removeEventListener('drop', miss); };
  });
  onDestroy(clear);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="dropzone" data-over={over || undefined}
  ondragenter={e => { if (hasFiles(e)) { e.preventDefault(); depth++; over = true; } }}
  ondragover={e => { if (hasFiles(e)) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; } }}
  ondragleave={() => { if (depth > 0 && --depth === 0) over = false; }}
  ondrop={e => { e.preventDefault(); depth = 0; over = false; take(e.dataTransfer?.files ?? null); }}>
  <button type="button" class="dropzone-target" onclick={() => input.click()}>
    <span class="dropzone-art" bind:this={art} aria-hidden="true">{#each [0, 1, 2] as _}<span class="dropzone-sheet"><i></i><i></i><i></i><i></i><i></i></span>{/each}</span>
    <span class="dropzone-title">Drop your resume here</span>
    <span class="dropzone-choose">or choose a file</span>
    <span class="dropzone-touch">Choose your resume</span>
    <span class="dropzone-hint">PDF, DOCX or TXT. Demo only.</span>
  </button>
  <input bind:this={input} type="file" hidden {accept} onchange={() => { take(input.files); input.value = ''; }} />
</div>
<p class="specimen-hint" role="status" aria-live="polite" aria-atomic="true">{message}</p>
<button type="button" class="interactive-only specimen-reset" data-action="part-reset" data-cta="part-replay" data-cta-source={source} onclick={reset}>Reset</button>
