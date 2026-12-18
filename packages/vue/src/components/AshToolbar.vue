<template>
  <div class="ash-toolbar" role="toolbar">
    <div class="ash-toolbar__search"><slot name="search" /></div>
    <slot />
    <div class="ash-toolbar__end"><slot name="end" /></div>
  </div>
</template>
