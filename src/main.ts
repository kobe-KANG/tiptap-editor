import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faUndo, faRedo, faList, faListUl, faListOl, faBold, faItalic, faCaretDown, faAlignCenter, faAlignLeft, faAlignRight, faQuoteLeft, faCode } from '@fortawesome/free-solid-svg-icons'

library.add(faUndo, faRedo, faList, faListUl, faListOl, faBold, faItalic, faCaretDown, faAlignCenter, faAlignLeft, faAlignRight, faQuoteLeft, faCode)

const app = createApp(App)
app.component('font-awesome-icon', FontAwesomeIcon)

app.mount('#app')
