<script>
  // Inline SVG from @ashvin-ui/icons. The strings are part of the library, so {@html} is safe here.
  import { iconSvg } from './internal.js';
  let { name, cls = '' } = $props();
</script>
<span class={cls || undefined} style={cls ? undefined : 'display:contents'} aria-hidden="true">{@html iconSvg(name)}</span>
