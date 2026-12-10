<script lang="ts">
  import '@bonbon-ui/tokens/tokens.css';
  import '@bonbon-ui/tokens/themes.css';
  import '@bonbon-ui/tokens/undefined.css';
  import '../app.css';

  let { children } = $props();
</script>

{@render children()}
