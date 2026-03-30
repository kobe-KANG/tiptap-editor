<script setup lang="ts">
import { Editor } from '@tiptap/vue-3';
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps<{
  editor: Editor | undefined
}>()

// 드롭다운 상태 관리
const isHeadingOpen = ref(false);
const isListOpen = ref(false);

onMounted(() => window.addEventListener('click', closeDropdowns));
onBeforeUnmount(() => window.removeEventListener('click', closeDropdowns));

// 바깥 클릭 시 드롭다운 닫기 로직
const closeDropdowns = (e: MouseEvent) => {
  if (!(e.target as HTMLElement).closest('.group-dropdown')) {
    isHeadingOpen.value = false;
    isListOpen.value = false;
  }
};
// 현재 헤딩 텍스트 계산
const getHeadingLabel = () => {
  if (!props.editor) return 'Normal';
  if (props.editor.isActive('heading', { level: 1 })) return 'H1';
  if (props.editor.isActive('heading', { level: 2 })) return 'H2';
  if (props.editor.isActive('heading', { level: 3 })) return 'H3';
  return 'Normal';
};


const toggleUnifiedQuote = () => {
  if (!props.editor) return

  const { from, to } = props.editor.state.selection
  
  // 이미 인용구라면 해제(Lift), 아니면 전체를 하나로 감싸기(Wrap)
  if (props.editor.isActive('blockquote')) {
    props.editor.chain().focus().lift('blockquote').run()
  } else {
    // wrapIn은 선택된 모든 블록을 하나의 blockquote 안에 집어넣어
    props.editor.chain().focus().wrapIn('blockquote').run()
  }
}

const toggleUnifiedCodeBlock = () => {
  if (!props.editor) return

  // 선택 영역을 하나의 codeBlock으로 강제 변환
  props.editor
    .chain()
    .focus()
    // 'p'나 'h1' 같은 블록들을 지우고 그 안의 텍스트만 추출해서 codeBlock에 넣음
    .toggleCodeBlock() 
    .run()
}
</script>

<template>
  <div v-if="editor" class="toolbar">
    <div class="group">
      <button @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()"><font-awesome-icon icon="fa-solid fa-undo" /></button>
      <button @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()"><font-awesome-icon icon="fa-solid fa-redo" /></button>
    </div>

    <div class="group group-dropdown">
      <button @click="isHeadingOpen = !isHeadingOpen" class="dropdown-trigger">
        {{ getHeadingLabel() }} 
        <font-awesome-icon icon="fa-solid fa-caret-down" class="icon-small" />
      </button>
      
      <div v-if="isHeadingOpen" class="dropdown-menu">
        <button @click="editor.chain().focus().setParagraph().run(); isHeadingOpen = false" :class="{ 'is-active': editor.isActive('paragraph') }">Normal</button>
        <button @click="editor.chain().focus().toggleHeading({ level: 1 }).run(); isHeadingOpen = false" :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }">H1</button>
        <button @click="editor.chain().focus().toggleHeading({ level: 2 }).run(); isHeadingOpen = false" :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }">H2</button>
        <button @click="editor.chain().focus().toggleHeading({ level: 3 }).run(); isHeadingOpen = false" :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }">H3</button>
      </div>
    </div>

    <div class="group group-dropdown">
      <button @click="isListOpen = !isListOpen" class="dropdown-trigger">
        <font-awesome-icon icon="fa-solid fa-list" />
        <font-awesome-icon icon="fa-solid fa-caret-down" class="icon-small" />
      </button>

      <div v-if="isListOpen" class="dropdown-menu">
        <button @click="editor.chain().focus().toggleBulletList().run(); isListOpen = false" :class="{ 'is-active': editor.isActive('bulletList') }">
          <font-awesome-icon icon="fa-solid fa-list-ul" /> Bullet List
        </button>
        <button @click="editor.chain().focus().toggleOrderedList().run(); isListOpen = false" :class="{ 'is-active': editor.isActive('orderedList') }">
          <font-awesome-icon icon="fa-solid fa-list-ol" /> Ordered List
        </button>
      </div>
    </div>
    
    <div class="group">
      <button @click="editor.chain().focus().toggleBold().run()" :class="{ 'is-active': editor.isActive('bold') }"><font-awesome-icon icon="fa-solid fa-bold" /></button>
      <button @click="editor.chain().focus().toggleItalic().run()" :class="{ 'is-active': editor.isActive('italic') }"><font-awesome-icon icon="fa-solid fa-italic" /></button>
      <button @click="editor.chain().focus().toggleStrike().run()" :class="{ 'is-active': editor.isActive('strike') }"><s>S</s></button>
      <button @click="editor.chain().focus().toggleUnderline().run()" :class="{ 'is-active': editor.isActive('underline') }"><u>U</u></button>
    </div>

    <div class="group">
      <button @click="editor.chain().focus().setTextAlign('left').run()" :class="{ 'is-active': editor.isActive({ textAlign: 'left' }) }"><font-awesome-icon icon="fa-solid fa-align-left" /></button>
      <button @click="editor.chain().focus().setTextAlign('center').run()" :class="{ 'is-active': editor.isActive({ textAlign: 'center' }) }"><font-awesome-icon icon="fa-solid fa-align-center" /></button>
      <button @click="editor.chain().focus().setTextAlign('right').run()" :class="{ 'is-active': editor.isActive({ textAlign: 'right' }) }"><font-awesome-icon icon="fa-solid fa-align-right" /></button>
    </div>

    <div class="group">
      <button @click="toggleUnifiedQuote" :class="{ 'is-active': editor.isActive('blockquote') }"><font-awesome-icon icon="fa-solid fa-quote-left" /></button>
      <button @click="toggleUnifiedCodeBlock" :class="{ 'is-active': editor.isActive('codeBlock') }"><font-awesome-icon icon="fa-solid fa-code" /></button>
    </div>

  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 8px;
  padding: 6px;
  background: #fff;
  border-bottom: 1px solid #ddd;
  align-items: center;
}

.group {
  display: flex;
  gap: 2px;
  position: relative; /* 드롭다운 메뉴 위치 기준 */
}

/* 드롭다운 메뉴 스타일 */
.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: white;
  border: 1px solid #ccc;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  z-index: 100;
  min-width: 120px;
  margin-top: 4px;
  border-radius: 4px;
}

.dropdown-menu button {
  width: 100%;
  text-align: left;
  border: none;
  border-radius: 0;
  padding: 8px 12px;
}

.dropdown-menu button:hover {
  background: #f5f5f5;
}

/* 공통 버튼 스타일 */
button {
  padding: 4px 10px;
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}

button.is-active {
  background: #eee;
  font-weight: bold;
}

.icon-small {
  font-size: 10px;
}
</style>