import { reactive } from 'vue'

/**
 * Minimal base class for the homepage logic (app/logic/home.js).
 * The page logic was written as a class with setState() and renderVals(); here setState writes into a
 * Vue reactive object, so any template reading renderVals() re-renders when state changes.
 */
export class DCLogic {
  constructor() {
    this.props = {}
    this.state = reactive({})
  }

  setState(patch) {
    Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch)
  }

  forceUpdate() {}
}
