<script>
  import { VERIFY_ICON } from '@ashvin-ui/core';
  import Svg from './Svg.svelte';
  let { status = 'verified', label } = $props();
  const words = { verified: 'Verified', unverified: 'Not verified', checking: 'Checking' };
</script>
<span class="ash-verify ash-verify--{status}" title={words[status]}><Svg name={VERIFY_ICON[status]} /><span>{label}</span><span class="ash-sr">, {words[status]}</span></span>
