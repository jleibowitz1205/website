/* Minimal runtime for the Convergence site.
 * Renders the page template (index.html, #tpl) from Component.renderVals(),
 * patches the DOM with morphdom on every setState, and wires events by delegation.
 * Template syntax: {{path}} holes, <sc-for list="{{x}}" as="item">, <sc-if value="{{x}}">,
 * onClick / onChange / onKeyDown handlers and ref callbacks. */
(function () {
  'use strict';
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return ESC[c]; }); }
  function get(ctx, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var cur = ctx, parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (cur == null) return undefined; cur = cur[parts[i]]; }
    return cur;
  }
  var EVENTS = { onclick: 'click', onchange: 'change', onkeydown: 'keydown', oninput: 'input' };
  var handlers = [], refs = [], comp, tpl, root, queued = 0;

  function expand(src, ctx) {
    src = src.replace(/<sc-for\s+list="\{\{\s*([\w.$]+)\s*\}\}"\s+as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, function (m, path, name, body) {
      var list = get(ctx, path) || [];
      return list.map(function (item, i) {
        var c = Object.create(ctx); c[name] = item; c.$index = i;
        return expand(body, c);
      }).join('');
    });
    src = src.replace(/<sc-if\s+value="\{\{\s*([\w.$]+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, function (m, path, body) {
      return get(ctx, path) ? expand(body, ctx) : '';
    });
    src = src.replace(/\s([A-Za-z][\w-]*)="\{\{\s*([\w.$]+)\s*\}\}"/g, function (m, name, path) {
      var val = get(ctx, path), ln = name.toLowerCase();
      if (EVENTS[ln]) return ' data-on-' + EVENTS[ln] + '="' + (handlers.push(val) - 1) + '"';
      if (ln === 'ref') return ' data-ref="' + (refs.push(val) - 1) + '"';
      if (typeof val === 'boolean') return val ? ' ' + ln : '';
      if (ln === 'value') return ' value="' + esc(val) + '" data-value="' + esc(val) + '"';
      return ' ' + ln + '="' + esc(val) + '"';
    });
    return src.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, function (m, path) { return esc(get(ctx, path)); });
  }

  function render() {
    queued = 0; handlers = []; refs = [];
    var next = document.createElement('div');
    next.innerHTML = expand(tpl, comp.renderVals());
    morphdom(root, next, {
      childrenOnly: true,
      onBeforeElUpdated: function (from, to) {
        if (from.hasAttribute('data-keep')) return false;
        return !from.isEqualNode(to);
      }
    });
    root.querySelectorAll('[data-ref]').forEach(function (el) { var f = refs[+el.getAttribute('data-ref')]; if (typeof f === 'function') f(el); });
    root.querySelectorAll('select[data-value]').forEach(function (el) { if (el.value !== el.getAttribute('data-value')) el.value = el.getAttribute('data-value'); });
    root.querySelectorAll('video[muted]').forEach(function (v) { v.muted = true; });
  }
  function schedule() { if (!queued) queued = requestAnimationFrame(render); }

  function DCLogic() { this.props = {}; this.state = undefined; }
  DCLogic.prototype.setState = function (s) {
    var patch = typeof s === 'function' ? s(this.state || {}) : s;
    this.state = Object.assign({}, this.state || {}, patch);
    schedule();
  };
  DCLogic.prototype.forceUpdate = schedule;
  window.DCLogic = DCLogic;

  function delegate(type) {
    root.addEventListener(type, function (e) {
      var attr = 'data-on-' + type, el = e.target.closest('[' + attr + ']');
      if (!el || !root.contains(el)) return;
      var f = handlers[+el.getAttribute(attr)];
      if (typeof f === 'function') f(e);
    });
  }

  window.startApp = function (Component) {
    tpl = document.getElementById('tpl').textContent;
    root = document.getElementById('app');
    comp = new Component();
    comp.props = {};
    render();
    ['click', 'change', 'keydown', 'input'].forEach(delegate);
    if (comp.componentDidMount) comp.componentDidMount();
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
  };
})();
