<script lang="ts">
  import '@bonbonui/tokens/tokens.css';
  import '@bonbonui/tokens/themes.css';
  import '@bonbonui/tokens/undefined.css';
  import '../app.css';

  let { children } = $props();
</script>

{@render children()}
