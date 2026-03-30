<script setup lang="ts">
import { ref } from 'vue'
import Editor from './components/Editor.vue'

const content = ref('<p>Hello Tiptap!</p>');
</script>

<template>
    <Editor v-model="content" />
</template>
