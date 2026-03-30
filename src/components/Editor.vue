<template>
    <div class="editor-container">
        <TiptapToolbar :editor="editor" />
        <editor-content :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import { StarterKit } from '@tiptap/starter-kit'
import { TextStyle } from '@tiptap/extension-text-style'
import { TextAlign } from '@tiptap/extension-text-align'
import { Underline } from '@tiptap/extension-underline'

// 이미지 & 색상 관련
import { Color } from '@tiptap/extension-color'
import { Image } from '@tiptap/extension-image'
import { Link } from '@tiptap/extension-link'
import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'
import 'highlight.js/styles/atom-one-light.css'

// 테이블 관련 (Named Import 필수!)
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'

import TiptapToolbar from './TiptapToolbar.vue' // 방금 만든 툴바

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits(['update:modelValue'])

const lowlight = createLowlight(common);

const editor = useEditor({
  content: props.modelValue,
  editorProps: {
    attributes: {
      class: 'tiptap',
    }
  },
  extensions: [
    StarterKit.configure({
      codeBlock: false, // 기본 codeBlock은 끄고
      blockquote: {
        HTMLAttributes: {
          class: 'tiptap-quote', // 클래스를 명시적으로 줘서 CSS 충돌 방지
        },
      },
    }),
    CodeBlockLowlight.configure({
      lowlight, // 문법 강조용 lowlight 적용
    }),
    TextStyle,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Underline,
    Color,
    Image.configure({ inline: true, allowBase64: true }),
    Link.configure({ openOnClick: false }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
  ],
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML())
  },
})

</script>

<style lang="scss" scoped>
/* 에디터 기본 컨테이너 및 텍스트 스타일 */
:deep(.tiptap) {
  width: 100%;

  &:focus {
    outline: none;
  }

  /* 블록 요소 간격 설정 */
  blockquote, h1, h2, h3, h4, h5, ol, pre, ul {
    margin: 1rem 0;
  }

  p {
    margin: 0.5rem 0;
  }

  /* 첫 번째 요소와 마지막 요소의 여백 제거 (Layout 최적화) */
  & > *:first-child {
    margin-top: 0 !important;
  }
  & > *:last-child {
    margin-bottom: 0 !important;
  }

  h1 {
    font-size: 2.4rem;
    line-height: 1.3;
    border-bottom: solid 1px #e8e8e8;
    padding-bottom: 6px;
    margin-bottom: 1.2rem;
  }

  h2 { font-size: 1.8rem; line-height: 1.3; }
  h3 { font-size: 1.4rem; line-height: 1.3; }
  h4 { font-size: 1.2rem; line-height: 1.3; }
  h5 { font-size: 1.0rem; line-height: 1.3; }

  blockquote {
    margin: 1rem 0;
    padding-left: 1rem;
    border-left: 3px solid rgba(0, 0, 0, 0.1);
    color: rgba(0, 0, 0, 0.8);

    p {
      margin: 0.5rem 0;
    }
  }

  /* 1. Placeholder (내용이 비었을 때 안내 문구) */
  *.is-empty:nth-child(1)::before,
  *.is-empty:nth-child(2)::before {
    content: attr(data-empty-text);
    float: left;
    color: #aaa;
    pointer-events: none;
    height: 0;
    font-style: normal;
  }

  /* 2. 에디터 내부 컴포넌트 (버튼, 메시지 박스) */
  .button {
    font-weight: 700;
    display: inline-flex;
    background: rgba(0, 0, 0, .1);
    border: 0;
    padding: .2rem .5rem;
    margin-right: .2rem;
    border-radius: 3px;
    cursor: pointer;
    &:hover { background-color: rgba(0, 0, 0, .15); }
  }

  .message {
    background-color: rgba(0, 0, 0, .05);
    color: rgba(0, 0, 0, .7);
    padding: 1rem;
    border-radius: 6px;
    margin-bottom: 1.5rem;
    font-style: italic;
  }

  /* 3. 테이블 스타일 (Resizing 및 셀 선택 포함) */
  .editor__content {
    table {
      border-collapse: collapse;
      table-layout: fixed;
      width: 100%;
      margin: 0;
      overflow: hidden;

      td, th {
        min-width: 1em;
        border: 1px solid #ddd;
        padding: 5px;
        vertical-align: top;
        box-sizing: border-box;
        position: relative;
        & > * { margin-bottom: 0; }
      }
      th { font-weight: 700; text-align: left; }
      
      .selectedCell:after {
        z-index: 2;
        position: absolute;
        content: "";
        left: 0; right: 0; top: 0; bottom: 0;
        background: rgba(200, 200, 255, .4);
        pointer-events: none;
      }
      
      .column-resize-handle {
        position: absolute;
        right: -2px; top: 0; bottom: 0;
        width: 4px;
        z-index: 20;
        background-color: #adf;
        pointer-events: none;
      }
    }
  }

  /* 4. 코드 블록 & 하이라이팅 (Highlight.js 대응) */
  pre {
    position: relative; /* 기준점 설정 */
    padding-top: 2rem;  /* 언어 표시가 들어갈 윗공간 확보 */
    background: #F6F8FA;
    border: 1px solid #d0d7de; // 연한 테두리
    border-radius: 6px;
    padding: 1rem;
    margin: 1.5rem 0;
    font-size: .8rem;
    overflow-x: auto;

    &:first-child {
      margin-top: 0;
    }
    &:last-child {
      margin-bottom: 0;
    }

    &::before {
      content: attr(data-language);
      position: absolute;
      top: 10px;
      right: 15px;
      
      background: rgba(0, 0, 0, 0.05); /* 살짝 배경 깔기 */
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.7rem;
      color: #888;
    }
  }

  code {
    display: block; // 인라인이 아니라 블록으로 취급
    white-space: pre-wrap; // 줄바꿈 허용
    margin: 0;
    padding: 0;
  }
  
  p code {
    padding: 0.2rem 0.4rem;
    border-radius: 6px;
    font-size: 0.9rem;
    font-family: 'JetBrains Mono', monospace;
  }

  /* 5. 정렬(Alignment) 및 들여쓰기(Indent) 강제 적용 */
  @for $i from 1 through 7 {
    *[data-indent="#{$i}"] { margin-left: #{$i * 30}px !important; }
  }

  *[data-text-align="center"] { text-align: center !important; }
  *[data-text-align="right"] { text-align: right !important; }
  *[data-text-align="justify"] { text-align: justify !important; }
}
</style>