const __pluginConfig =  {
  "name": "windy-plugin-floten-port2port",
  "version": "0.6.2",
  "icon": "⚓",
  "title": "Port to port",
  "description": "Sea route between two ports along official shipping lanes: distance, waypoints, ETA for your speed, and download to GPX, RTZ for ECDIS, Furuno, JRC or KML. Distances from Eurostat SeaRoute. Data by floten.app",
  "author": "floten.app",
  "repository": "https://github.com/soloshenko747-boop/floten-windy-plugin",
  "desktopUI": "rhpane",
  "mobileUI": "fullscreen",
  "routerPath": "/floten-port2port",
  "private": false,
  "built": 1795706573456,
  "builtReadable": "2026-11-26T15:22:53.456Z",
  "screenshot": "screenshot.jpg"
};

// transformCode: import bcast from '@windy/broadcast';
const bcast = W.broadcast;

// transformCode: import { map } from '@windy/map';
const { map } = W.map;


/** @returns {void} */
function noop() {}

function run(fn) {
	return fn();
}

function blank_object() {
	return Object.create(null);
}

/**
 * @param {Function[]} fns
 * @returns {void}
 */
function run_all(fns) {
	fns.forEach(run);
}

/**
 * @param {any} thing
 * @returns {thing is Function}
 */
function is_function(thing) {
	return typeof thing === 'function';
}

/** @returns {boolean} */
function safe_not_equal(a, b) {
	return a != a ? b == b : a !== b || (a && typeof a === 'object') || typeof a === 'function';
}

/** @returns {boolean} */
function is_empty(obj) {
	return Object.keys(obj).length === 0;
}

/**
 * @param {Node} target
 * @param {Node} node
 * @returns {void}
 */
function append(target, node) {
	target.appendChild(node);
}

/**
 * @param {Node} target
 * @param {string} style_sheet_id
 * @param {string} styles
 * @returns {void}
 */
function append_styles(target, style_sheet_id, styles) {
	const append_styles_to = get_root_for_style(target);
	if (!append_styles_to.getElementById(style_sheet_id)) {
		const style = element('style');
		style.id = style_sheet_id;
		style.textContent = styles;
		append_stylesheet(append_styles_to, style);
	}
}

/**
 * @param {Node} node
 * @returns {ShadowRoot | Document}
 */
function get_root_for_style(node) {
	if (!node) return document;
	const root = node.getRootNode ? node.getRootNode() : node.ownerDocument;
	if (root && /** @type {ShadowRoot} */ (root).host) {
		return /** @type {ShadowRoot} */ (root);
	}
	return node.ownerDocument;
}

/**
 * @param {ShadowRoot | Document} node
 * @param {HTMLStyleElement} style
 * @returns {CSSStyleSheet}
 */
function append_stylesheet(node, style) {
	append(/** @type {Document} */ (node).head || node, style);
	return style.sheet;
}

/**
 * @param {Node} target
 * @param {Node} node
 * @param {Node} [anchor]
 * @returns {void}
 */
function insert(target, node, anchor) {
	target.insertBefore(node, anchor || null);
}

/**
 * @param {Node} node
 * @returns {void}
 */
function detach(node) {
	if (node.parentNode) {
		node.parentNode.removeChild(node);
	}
}

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} name
 * @returns {HTMLElementTagNameMap[K]}
 */
function element(name) {
	return document.createElement(name);
}

/**
 * @param {string} data
 * @returns {Text}
 */
function text(data) {
	return document.createTextNode(data);
}

/**
 * @returns {Text} */
function space() {
	return text(' ');
}

/**
 * @param {EventTarget} node
 * @param {string} event
 * @param {EventListenerOrEventListenerObject} handler
 * @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
 * @returns {() => void}
 */
function listen(node, event, handler, options) {
	node.addEventListener(event, handler, options);
	return () => node.removeEventListener(event, handler, options);
}

/**
 * @param {Element} node
 * @param {string} attribute
 * @param {string} [value]
 * @returns {void}
 */
function attr(node, attribute, value) {
	if (value == null) node.removeAttribute(attribute);
	else if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
}

/** @returns {number} */
function to_number(value) {
	return value === '' ? null : +value;
}

/**
 * @param {Element} element
 * @returns {ChildNode[]}
 */
function children(element) {
	return Array.from(element.childNodes);
}

/**
 * @param {Text} text
 * @param {unknown} data
 * @returns {void}
 */
function set_data(text, data) {
	data = '' + data;
	if (text.data === data) return;
	text.data = /** @type {string} */ (data);
}

/**
 * @returns {void} */
function set_input_value(input, value) {
	input.value = value == null ? '' : value;
}

/**
 * @returns {void} */
function select_option(select, value, mounting) {
	for (let i = 0; i < select.options.length; i += 1) {
		const option = select.options[i];
		if (option.__value === value) {
			option.selected = true;
			return;
		}
	}
	if (!mounting || value !== undefined) {
		select.selectedIndex = -1; // no option should be selected
	}
}

function select_value(select) {
	const selected_option = select.querySelector(':checked');
	return selected_option && selected_option.__value;
}

/**
 * @typedef {Node & {
 * 	claim_order?: number;
 * 	hydrate_init?: true;
 * 	actual_end_child?: NodeEx;
 * 	childNodes: NodeListOf<NodeEx>;
 * }} NodeEx
 */

/** @typedef {ChildNode & NodeEx} ChildNodeEx */

/** @typedef {NodeEx & { claim_order: number }} NodeEx2 */

/**
 * @typedef {ChildNodeEx[] & {
 * 	claim_info?: {
 * 		last_index: number;
 * 		total_claimed: number;
 * 	};
 * }} ChildNodeArray
 */

let current_component;

/** @returns {void} */
function set_current_component(component) {
	current_component = component;
}

function get_current_component() {
	if (!current_component) throw new Error('Function called outside component initialization');
	return current_component;
}

/**
 * The `onMount` function schedules a callback to run as soon as the component has been mounted to the DOM.
 * It must be called during the component's initialisation (but doesn't need to live *inside* the component;
 * it can be called from an external module).
 *
 * If a function is returned _synchronously_ from `onMount`, it will be called when the component is unmounted.
 *
 * `onMount` does not run inside a [server-side component](https://svelte.dev/docs#run-time-server-side-component-api).
 *
 * https://svelte.dev/docs/svelte#onmount
 * @template T
 * @param {() => import('./private.js').NotFunction<T> | Promise<import('./private.js').NotFunction<T>> | (() => any)} fn
 * @returns {void}
 */
function onMount(fn) {
	get_current_component().$$.on_mount.push(fn);
}

/**
 * Schedules a callback to run immediately before the component is unmounted.
 *
 * Out of `onMount`, `beforeUpdate`, `afterUpdate` and `onDestroy`, this is the
 * only one that runs inside a server-side component.
 *
 * https://svelte.dev/docs/svelte#ondestroy
 * @param {() => any} fn
 * @returns {void}
 */
function onDestroy(fn) {
	get_current_component().$$.on_destroy.push(fn);
}

const dirty_components = [];
const binding_callbacks = [];

let render_callbacks = [];

const flush_callbacks = [];

const resolved_promise = /* @__PURE__ */ Promise.resolve();

let update_scheduled = false;

/** @returns {void} */
function schedule_update() {
	if (!update_scheduled) {
		update_scheduled = true;
		resolved_promise.then(flush);
	}
}

/** @returns {void} */
function add_render_callback(fn) {
	render_callbacks.push(fn);
}

// flush() calls callbacks in this order:
// 1. All beforeUpdate callbacks, in order: parents before children
// 2. All bind:this callbacks, in reverse order: children before parents.
// 3. All afterUpdate callbacks, in order: parents before children. EXCEPT
//    for afterUpdates called during the initial onMount, which are called in
//    reverse order: children before parents.
// Since callbacks might update component values, which could trigger another
// call to flush(), the following steps guard against this:
// 1. During beforeUpdate, any updated components will be added to the
//    dirty_components array and will cause a reentrant call to flush(). Because
//    the flush index is kept outside the function, the reentrant call will pick
//    up where the earlier call left off and go through all dirty components. The
//    current_component value is saved and restored so that the reentrant call will
//    not interfere with the "parent" flush() call.
// 2. bind:this callbacks cannot trigger new flush() calls.
// 3. During afterUpdate, any updated components will NOT have their afterUpdate
//    callback called a second time; the seen_callbacks set, outside the flush()
//    function, guarantees this behavior.
const seen_callbacks = new Set();

let flushidx = 0; // Do *not* move this inside the flush() function

/** @returns {void} */
function flush() {
	// Do not reenter flush while dirty components are updated, as this can
	// result in an infinite loop. Instead, let the inner flush handle it.
	// Reentrancy is ok afterwards for bindings etc.
	if (flushidx !== 0) {
		return;
	}
	const saved_component = current_component;
	do {
		// first, call beforeUpdate functions
		// and update components
		try {
			while (flushidx < dirty_components.length) {
				const component = dirty_components[flushidx];
				flushidx++;
				set_current_component(component);
				update(component.$$);
			}
		} catch (e) {
			// reset dirty state to not end up in a deadlocked state and then rethrow
			dirty_components.length = 0;
			flushidx = 0;
			throw e;
		}
		set_current_component(null);
		dirty_components.length = 0;
		flushidx = 0;
		while (binding_callbacks.length) binding_callbacks.pop()();
		// then, once components are updated, call
		// afterUpdate functions. This may cause
		// subsequent updates...
		for (let i = 0; i < render_callbacks.length; i += 1) {
			const callback = render_callbacks[i];
			if (!seen_callbacks.has(callback)) {
				// ...so guard against infinite loops
				seen_callbacks.add(callback);
				callback();
			}
		}
		render_callbacks.length = 0;
	} while (dirty_components.length);
	while (flush_callbacks.length) {
		flush_callbacks.pop()();
	}
	update_scheduled = false;
	seen_callbacks.clear();
	set_current_component(saved_component);
}

/** @returns {void} */
function update($$) {
	if ($$.fragment !== null) {
		$$.update();
		run_all($$.before_update);
		const dirty = $$.dirty;
		$$.dirty = [-1];
		$$.fragment && $$.fragment.p($$.ctx, dirty);
		$$.after_update.forEach(add_render_callback);
	}
}

/**
 * Useful for example to execute remaining `afterUpdate` callbacks before executing `destroy`.
 * @param {Function[]} fns
 * @returns {void}
 */
function flush_render_callbacks(fns) {
	const filtered = [];
	const targets = [];
	render_callbacks.forEach((c) => (fns.indexOf(c) === -1 ? filtered.push(c) : targets.push(c)));
	targets.forEach((c) => c());
	render_callbacks = filtered;
}

const outroing = new Set();

/**
 * @param {import('./private.js').Fragment} block
 * @param {0 | 1} [local]
 * @returns {void}
 */
function transition_in(block, local) {
	if (block && block.i) {
		outroing.delete(block);
		block.i(local);
	}
}

/** @typedef {1} INTRO */
/** @typedef {0} OUTRO */
/** @typedef {{ direction: 'in' | 'out' | 'both' }} TransitionOptions */
/** @typedef {(node: Element, params: any, options: TransitionOptions) => import('../transition/public.js').TransitionConfig} TransitionFn */

/**
 * @typedef {Object} Outro
 * @property {number} r
 * @property {Function[]} c
 * @property {Object} p
 */

/**
 * @typedef {Object} PendingProgram
 * @property {number} start
 * @property {INTRO|OUTRO} b
 * @property {Outro} [group]
 */

/**
 * @typedef {Object} Program
 * @property {number} a
 * @property {INTRO|OUTRO} b
 * @property {1|-1} d
 * @property {number} duration
 * @property {number} start
 * @property {number} end
 * @property {Outro} [group]
 */

// general each functions:

function ensure_array_like(array_like_or_iterator) {
	return array_like_or_iterator?.length !== undefined
		? array_like_or_iterator
		: Array.from(array_like_or_iterator);
}

// keyed each functions:

/** @returns {void} */
function destroy_block(block, lookup) {
	block.d(1);
	lookup.delete(block.key);
}

/** @returns {any[]} */
function update_keyed_each(
	old_blocks,
	dirty,
	get_key,
	dynamic,
	ctx,
	list,
	lookup,
	node,
	destroy,
	create_each_block,
	next,
	get_context
) {
	let o = old_blocks.length;
	let n = list.length;
	let i = o;
	const old_indexes = {};
	while (i--) old_indexes[old_blocks[i].key] = i;
	const new_blocks = [];
	const new_lookup = new Map();
	const deltas = new Map();
	const updates = [];
	i = n;
	while (i--) {
		const child_ctx = get_context(ctx, list, i);
		const key = get_key(child_ctx);
		let block = lookup.get(key);
		if (!block) {
			block = create_each_block(key, child_ctx);
			block.c();
		} else {
			// defer updates until all the DOM shuffling is done
			updates.push(() => block.p(child_ctx, dirty));
		}
		new_lookup.set(key, (new_blocks[i] = block));
		if (key in old_indexes) deltas.set(key, Math.abs(i - old_indexes[key]));
	}
	const will_move = new Set();
	const did_move = new Set();
	/** @returns {void} */
	function insert(block) {
		transition_in(block, 1);
		block.m(node, next);
		lookup.set(block.key, block);
		next = block.first;
		n--;
	}
	while (o && n) {
		const new_block = new_blocks[n - 1];
		const old_block = old_blocks[o - 1];
		const new_key = new_block.key;
		const old_key = old_block.key;
		if (new_block === old_block) {
			// do nothing
			next = new_block.first;
			o--;
			n--;
		} else if (!new_lookup.has(old_key)) {
			// remove old block
			destroy(old_block, lookup);
			o--;
		} else if (!lookup.has(new_key) || will_move.has(new_key)) {
			insert(new_block);
		} else if (did_move.has(old_key)) {
			o--;
		} else if (deltas.get(new_key) > deltas.get(old_key)) {
			did_move.add(new_key);
			insert(new_block);
		} else {
			will_move.add(old_key);
			o--;
		}
	}
	while (o--) {
		const old_block = old_blocks[o];
		if (!new_lookup.has(old_block.key)) destroy(old_block, lookup);
	}
	while (n) insert(new_blocks[n - 1]);
	run_all(updates);
	return new_blocks;
}

/** @returns {void} */
function mount_component(component, target, anchor) {
	const { fragment, after_update } = component.$$;
	fragment && fragment.m(target, anchor);
	// onMount happens before the initial afterUpdate
	add_render_callback(() => {
		const new_on_destroy = component.$$.on_mount.map(run).filter(is_function);
		// if the component was destroyed immediately
		// it will update the `$$.on_destroy` reference to `null`.
		// the destructured on_destroy may still reference to the old array
		if (component.$$.on_destroy) {
			component.$$.on_destroy.push(...new_on_destroy);
		} else {
			// Edge case - component was destroyed immediately,
			// most likely as a result of a binding initialising
			run_all(new_on_destroy);
		}
		component.$$.on_mount = [];
	});
	after_update.forEach(add_render_callback);
}

/** @returns {void} */
function destroy_component(component, detaching) {
	const $$ = component.$$;
	if ($$.fragment !== null) {
		flush_render_callbacks($$.after_update);
		run_all($$.on_destroy);
		$$.fragment && $$.fragment.d(detaching);
		// TODO null out other refs, including component.$$ (but need to
		// preserve final state?)
		$$.on_destroy = $$.fragment = null;
		$$.ctx = [];
	}
}

/** @returns {void} */
function make_dirty(component, i) {
	if (component.$$.dirty[0] === -1) {
		dirty_components.push(component);
		schedule_update();
		component.$$.dirty.fill(0);
	}
	component.$$.dirty[(i / 31) | 0] |= 1 << i % 31;
}

// TODO: Document the other params
/**
 * @param {SvelteComponent} component
 * @param {import('./public.js').ComponentConstructorOptions} options
 *
 * @param {import('./utils.js')['not_equal']} not_equal Used to compare props and state values.
 * @param {(target: Element | ShadowRoot) => void} [append_styles] Function that appends styles to the DOM when the component is first initialised.
 * This will be the `add_css` function from the compiled component.
 *
 * @returns {void}
 */
function init(
	component,
	options,
	instance,
	create_fragment,
	not_equal,
	props,
	append_styles = null,
	dirty = [-1]
) {
	const parent_component = current_component;
	set_current_component(component);
	/** @type {import('./private.js').T$$} */
	const $$ = (component.$$ = {
		fragment: null,
		ctx: [],
		// state
		props,
		update: noop,
		not_equal,
		bound: blank_object(),
		// lifecycle
		on_mount: [],
		on_destroy: [],
		on_disconnect: [],
		before_update: [],
		after_update: [],
		context: new Map(options.context || (parent_component ? parent_component.$$.context : [])),
		// everything else
		callbacks: blank_object(),
		dirty,
		skip_bound: false,
		root: options.target || parent_component.$$.root
	});
	append_styles && append_styles($$.root);
	let ready = false;
	$$.ctx = instance
		? instance(component, options.props || {}, (i, ret, ...rest) => {
				const value = rest.length ? rest[0] : ret;
				if ($$.ctx && not_equal($$.ctx[i], ($$.ctx[i] = value))) {
					if (!$$.skip_bound && $$.bound[i]) $$.bound[i](value);
					if (ready) make_dirty(component, i);
				}
				return ret;
		  })
		: [];
	$$.update();
	ready = true;
	run_all($$.before_update);
	// `false` as a special case of no DOM component
	$$.fragment = create_fragment ? create_fragment($$.ctx) : false;
	if (options.target) {
		if (options.hydrate) {
			// TODO: what is the correct type here?
			// @ts-expect-error
			const nodes = children(options.target);
			$$.fragment && $$.fragment.l(nodes);
			nodes.forEach(detach);
		} else {
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			$$.fragment && $$.fragment.c();
		}
		if (options.intro) transition_in(component.$$.fragment);
		mount_component(component, options.target, options.anchor);
		flush();
	}
	set_current_component(parent_component);
}

/**
 * Base class for Svelte components. Used when dev=false.
 *
 * @template {Record<string, any>} [Props=any]
 * @template {Record<string, any>} [Events=any]
 */
class SvelteComponent {
	/**
	 * ### PRIVATE API
	 *
	 * Do not use, may change at any time
	 *
	 * @type {any}
	 */
	$$ = undefined;
	/**
	 * ### PRIVATE API
	 *
	 * Do not use, may change at any time
	 *
	 * @type {any}
	 */
	$$set = undefined;

	/** @returns {void} */
	$destroy() {
		destroy_component(this, 1);
		this.$destroy = noop;
	}

	/**
	 * @template {Extract<keyof Events, string>} K
	 * @param {K} type
	 * @param {((e: Events[K]) => void) | null | undefined} callback
	 * @returns {() => void}
	 */
	$on(type, callback) {
		if (!is_function(callback)) {
			return noop;
		}
		const callbacks = this.$$.callbacks[type] || (this.$$.callbacks[type] = []);
		callbacks.push(callback);
		return () => {
			const index = callbacks.indexOf(callback);
			if (index !== -1) callbacks.splice(index, 1);
		};
	}

	/**
	 * @param {Partial<Props>} props
	 * @returns {void}
	 */
	$set(props) {
		if (this.$$set && !is_empty(props)) {
			this.$$.skip_bound = true;
			this.$$set(props);
			this.$$.skip_bound = false;
		}
	}
}

/**
 * @typedef {Object} CustomElementPropDefinition
 * @property {string} [attribute]
 * @property {boolean} [reflect]
 * @property {'String'|'Boolean'|'Number'|'Array'|'Object'} [type]
 */

// generated during release, do not modify

const PUBLIC_VERSION = '4';

if (typeof window !== 'undefined')
	// @ts-ignore
	(window.__svelte || (window.__svelte = { v: new Set() })).v.add(PUBLIC_VERSION);

/**
 * Экспорт маршрута порт→порт в форматы, которые открывают судовые программы.
 *
 * Позиции здесь всегда [lat, lon] в градусах — как их отдаёт движок после
 * переворота из GeoJSON. Внутри KML порядок обратный (lon,lat), это требование
 * самого формата, а не ошибка.
 *
 * Форматы:
 *   gpx    — GPX 1.1 с <rte> (OpenCPN, qtVlm, Garmin, Navionics)
 *   rtz11  — CIRM/IEC RTZ: файл .rtz с XML внутри (см. CIRM Wiki: .rtz — это XML,
 *            zip-контейнер .rtzp — отдельный, необязательный формат)
 *   rtzp   — тот же маршрут в контейнере .rtzp (zip с .rtz внутри) — для съёмных носителей
 *   furuno — Furuno FMD-3200/3300, RTZ 1.0 + manufacturer-расширения
 *   jrc    — JRC Route Sheet CSV (Route → Export/Import)
 *   csv    — простая таблица точек
 *   kml    — Google Earth
 */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buf[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

/** Zip без сжатия: RTZ — это архив, внутри которого лежит route.xml. */
function zipStore(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  // Фиксированная дата (1980-01-01 00:00) — чтобы одинаковый маршрут давал
  // побайтно одинаковый файл.
  const dosTime = 0;
  const dosDate = 0x0021;

  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // имена в UTF-8
    lv.setUint16(8, 0, true); // store
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);

    offset += local.length + data.length;
  }

  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + cdSize + end.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) { out.set(p, pos); pos += p.length; }
  for (const c of central) { out.set(c, pos); pos += c.length; }
  out.set(end, pos);
  return out;
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeName(s) {
  return String(s || 'route').replace(/[^\w\-. ]+/g, '_').trim() || 'route';
}

// ── GPX 1.1 ───────────────────────────────────────────────────────────
function gpxRoute(positions, name) {
  const pts = (positions || []).map((p, i) =>
    '  <rtept lat="' + p[0].toFixed(8) + '" lon="' + p[1].toFixed(8) + '">\n' +
    '    <name>WP' + (i + 1) + '</name>\n' +
    '  </rtept>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<gpx version="1.1" creator="floten.app" xmlns="http://www.topografix.com/GPX/1/1">\n' +
    '  <metadata><name>' + esc(name) + '</name></metadata>\n' +
    '<rte>\n  <name>' + esc(name) + '</name>\n' + pts.join('\n') + '\n</rte>\n</gpx>\n';
}

// ── KML ───────────────────────────────────────────────────────────────
function kmlRoute(positions, name) {
  const pts = (positions || []).map((p) => p[1].toFixed(8) + ',' + p[0].toFixed(8) + ',0');
  const marks = (positions || []).map((p, i) =>
    '    <Placemark><name>WP' + (i + 1) + '</name><Point><coordinates>' +
    p[1].toFixed(8) + ',' + p[0].toFixed(8) + ',0</coordinates></Point></Placemark>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n' +
    '  <name>' + esc(name) + '</name>\n' +
    '  <Style id="route"><LineStyle><color>ffd8c82e</color><width>3</width></LineStyle></Style>\n' +
    '  <Placemark><name>' + esc(name) + '</name><styleUrl>#route</styleUrl>\n' +
    '    <LineString><tessellate>1</tessellate><coordinates>\n      ' + pts.join('\n      ') +
    '\n    </coordinates></LineString></Placemark>\n' +
    marks.join('\n') + '\n</Document></kml>\n';
}

// ── CSV ───────────────────────────────────────────────────────────────
function csvRoute(positions, name) {
  const rows = ['wp,lat,lon'];
  (positions || []).forEach((p, i) => rows.push((i + 1) + ',' + p[0].toFixed(6) + ',' + p[1].toFixed(6)));
  rows[0] = '# ' + safeName(name).replace(/,/g, ' ') + '\r\n' + rows[0];
  return rows.join('\r\n') + '\r\n';
}

// ── CIRM RTZ 1.1 ──────────────────────────────────────────────────────
function rtz11Xml(positions, name) {
  const wps = (positions || []).map((p, i) =>
    '    <waypoint id="' + (i + 1) + '" name="WP' + (i + 1) + '">\n' +
    '      <position lat="' + p[0].toFixed(6) + '" lon="' + p[1].toFixed(6) + '"/>\n' +
    '    </waypoint>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<route version="1.1" xmlns="http://www.cirm.org/RTZ/1/1">\n' +
    '  <routeInfo routeName="' + esc(name) + '"/>\n' +
    '  <waypoints>\n' + wps.join('\n') + '\n  </waypoints>\n</route>\n';
}

// ── Furuno FMD-3200/3300 (RTZ 1.0 + extensions) ───────────────────────
function furunoRtz10Xml(positions, name, speedKn) {
  const DEF = {
    radius: 0.2, xtd: 0.5, contour: 30, ukc: 2.0,
    speed: Number(speedKn) > 0 ? Number(speedKn) : 12.0,
    draught: 10.0, margin: 40.0,
  };
  const leg =
    '      <leg portsideXTD="' + DEF.xtd.toFixed(6) + '" starboardXTD="' + DEF.xtd.toFixed(6) +
    '" safetyContour="' + DEF.contour + '" geometryType="Loxodrome"' +
    ' speedMax="' + DEF.speed.toFixed(6) + '" draughtForward="' + DEF.draught.toFixed(6) +
    '" draughtAft="' + DEF.draught.toFixed(6) + '" staticUKC="' + DEF.ukc.toFixed(6) + '"/>\n' +
    '      <extensions>\n' +
    '        <extension manufacturer="Furuno" name="AdditionalLegInfo" version="1.0">\n' +
    '          <property margin="' + DEF.margin.toFixed(6) + '" parallelLine1="0.000000" parallelLine2="0.000000"/>\n' +
    '        </extension>\n      </extensions>\n';
  const wps = (positions || []).map((p, i) =>
    '    <!--No.' + (i + 1) + ' waypoint-->\n' +
    '    <waypoint id="' + (i + 1) + '" name="" radius="' + DEF.radius.toFixed(6) + '">\n' +
    '      <position lat="' + p[0].toFixed(6) + '" lon="' + p[1].toFixed(6) + '"/>\n' +
    (i === 0 ? '' : leg) + '    </waypoint>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!--route node-->\n' +
    '<route version="1.0" xmlns="http://www.cirm.org/RTZ/1/0">\n' +
    '  <routeInfo routeName="' + esc(name) + '" optimizationMethod="MAX speed">\n' +
    '    <extensions>\n' +
    '      <extension manufacturer="Furuno" name="AdditionalRouteInfo" version="1.0">\n' +
    '        <property income="0" channelLimitMode="0" safetyContour="' + DEF.contour +
    '" ukcLimit="' + DEF.ukc.toFixed(6) + '"/>\n' +
    '      </extension>\n    </extensions>\n  </routeInfo>\n' +
    '  <waypoints>\n' + wps.join('\n') + '\n  </waypoints>\n  <schedules/>\n</route>\n';
}

// ── JRC Route Sheet CSV ───────────────────────────────────────────────
function pad2(n) { const s = String(Math.floor(n)); return s.length < 2 ? '0' + s : s; }
function pad3(n) { const s = String(Math.floor(n)); return s.length >= 3 ? s : ('000' + s).slice(-3); }
function pad3d(n) {
  const s = Number(n).toFixed(1);
  const dot = s.indexOf('.');
  return ('000' + s.slice(0, dot)).slice(-3) + s.slice(dot);
}
function degMin(v, pos, neg) {
  const a = Math.abs(Number(v) || 0);
  const d = Math.floor(a);
  const m = (a - d) * 60;
  const mm = m.toFixed(3);
  return pad2(d) + ',' + (Number(mm) < 10 ? '0' + mm : mm) + ',' + (v >= 0 ? pos : neg);
}

function jrcRouteSheetCsv(positions, name, speedKn) {
  const spd = Number(speedKn) > 0 ? Number(speedKn) : 12.5;
  const title = String(name || 'route').replace(/[\r\n,]/g, ' ').slice(0, 64);
  const lines = [
    '// ROUTE SHEET exported by JRC ECDIS.',
    '// <<NOTE>>This strings // indicate comment column/cells. You can edit freely.',
    '// ' + title + ',<Normal>,',
    '// WPT No.,LAT,,,LON,,,PORT[NM],STBD[NM],Arr. Rad[NM],Speed[kn],Sail(RL/GC),ROT[deg/min],Turn Rad[NM],Time Zone,,Name',
  ];
  (positions || []).forEach((p, i) => {
    const lat = degMin(p[0], 'N', 'S');
    const lon = degMin(p[1], 'E', 'W');
    if (i === 0) {
      lines.push(pad3(i) + ',' + lat + ',' + lon + ',***,***,***,***,***,***,***,00:00,E,');
    } else {
      lines.push(pad3(i) + ',' + lat + ',' + lon +
        ',0.50,0.50,0.50,' + pad3d(spd) + ',RL,23.87,0.50,00:00,E,');
    }
  });
  return lines.join('\r\n') + '\r\n';
}

const FORMATS = {
  gpx: { ext: '.gpx', mime: 'application/gpx+xml', build: (p, n) => gpxRoute(p, n) },
  rtz11: { ext: '.rtz', mime: 'application/xml', build: (p, n) => rtz11Xml(p, n) },
  rtzp: { ext: '.rtzp', mime: 'application/zip', build: (p, n) => zipStore([{ name: safeName(n) + '.rtz', data: rtz11Xml(p, n) }]) },
  furuno: { ext: '.rtz', mime: 'application/xml', build: (p, n, o) => furunoRtz10Xml(p, n, o.speed) },
  jrc: { ext: '.csv', mime: 'text/csv', build: (p, n, o) => jrcRouteSheetCsv(p, n, o.speed) },
  csv: { ext: '.csv', mime: 'text/csv', build: (p, n) => csvRoute(p, n) },
  kml: { ext: '.kml', mime: 'application/vnd.google-earth.kml+xml', build: (p, n) => kmlRoute(p, n) },
};

/** Собирает файл: { fileName, mime, bytes } — bytes это Uint8Array. */
function buildExport(format, positions, name, opts) {
  const f = FORMATS[format] || FORMATS.gpx;
  const built = f.build(positions || [], name || 'route', opts || {});
  const tag = format === 'furuno' ? '_furuno' : format === 'jrc' ? '_jrc' : '';
  return {
    fileName: safeName(name) + tag + f.ext,
    mime: f.mime,
    bytes: typeof built === 'string' ? new TextEncoder().encode(built) : built,
  };
}

const config = {
    title: 'Port to port'};

/* src/plugin.svelte generated by Svelte v4.2.20 */

function add_css(target) {
	append_styles(target, "svelte-7z10yu", ".pp.svelte-7z10yu.svelte-7z10yu{display:flex;flex-direction:column;gap:7px;font-size:12px;line-height:1.35}.pp-form.svelte-7z10yu.svelte-7z10yu{display:flex;flex-direction:column;gap:7px;position:relative}.pp-row.svelte-7z10yu.svelte-7z10yu{display:flex;align-items:flex-end;gap:6px}.pp-field.svelte-7z10yu.svelte-7z10yu{display:flex;flex-direction:column;gap:3px;flex:1 1 auto;min-width:0}.pp-field--speed.svelte-7z10yu.svelte-7z10yu{flex:0 0 96px}.pp-row--depart.svelte-7z10yu.svelte-7z10yu{align-items:center;gap:6px}.pp-label--inline.svelte-7z10yu.svelte-7z10yu{flex:0 0 auto;opacity:0.75}.pp-input--date.svelte-7z10yu.svelte-7z10yu{flex:1 1 auto;min-width:0;padding:0 6px}.pp-input--time.svelte-7z10yu.svelte-7z10yu{flex:0 0 92px;min-width:0;padding:0 6px}.pp-input--date.svelte-7z10yu.svelte-7z10yu,.pp-input--time.svelte-7z10yu.svelte-7z10yu{color-scheme:light dark}.pp-input--date.svelte-7z10yu.svelte-7z10yu::-webkit-calendar-picker-indicator,.pp-input--time.svelte-7z10yu.svelte-7z10yu::-webkit-calendar-picker-indicator{opacity:0.7;cursor:pointer}.pp-label.svelte-7z10yu.svelte-7z10yu{font-size:9.5px;line-height:1;text-transform:uppercase;letter-spacing:0.06em}.pp-input.svelte-7z10yu.svelte-7z10yu,.pp-swap.svelte-7z10yu.svelte-7z10yu,.pp-btn.svelte-7z10yu.svelte-7z10yu,.pp-select.svelte-7z10yu.svelte-7z10yu{box-sizing:border-box;height:30px;border:1px solid color-mix(in srgb, currentColor 32%, transparent);border-radius:8px;background:color-mix(in srgb, currentColor 7%, transparent);color:inherit;font:inherit;transition:background-color 0.12s ease, border-color 0.12s ease}.pp-input.svelte-7z10yu.svelte-7z10yu:focus-visible,.pp-swap.svelte-7z10yu.svelte-7z10yu:focus-visible,.pp-btn.svelte-7z10yu.svelte-7z10yu:focus-visible,.pp-select.svelte-7z10yu.svelte-7z10yu:focus-visible{outline:none;border-color:#2ec8d8;box-shadow:0 0 0 1px rgba(46, 200, 216, 0.45)}.pp-input.svelte-7z10yu.svelte-7z10yu{width:100%;padding:0 8px;background:color-mix(in srgb, currentColor 6%, transparent)}.pp-input.svelte-7z10yu.svelte-7z10yu::placeholder{opacity:0.45}.pp-input.svelte-7z10yu.svelte-7z10yu:focus{outline:none;border-color:#2ec8d8}.pp-input--num.svelte-7z10yu.svelte-7z10yu{padding-right:24px;text-align:right;font-variant-numeric:tabular-nums}.pp-speed.svelte-7z10yu.svelte-7z10yu{position:relative;display:block;flex:1 1 auto}.pp-speed.svelte-7z10yu .pp-unit.svelte-7z10yu{position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:10px;pointer-events:none}.pp-swap.svelte-7z10yu.svelte-7z10yu{flex:0 0 auto;width:30px;padding:0;font-size:13px;line-height:1;cursor:pointer}.pp-swap.svelte-7z10yu.svelte-7z10yu:hover{background:color-mix(in srgb, currentColor 15%, transparent)}.pp-btn.svelte-7z10yu.svelte-7z10yu{padding:0 10px;font-size:12px;cursor:pointer;white-space:nowrap}.pp-btn.svelte-7z10yu.svelte-7z10yu:hover:not(:disabled){background:color-mix(in srgb, currentColor 15%, transparent)}.pp-btn.svelte-7z10yu.svelte-7z10yu:disabled{color:color-mix(in srgb, currentColor 45%, transparent);border-color:color-mix(in srgb, currentColor 14%, transparent);background:color-mix(in srgb, currentColor 3%, transparent);cursor:default}.pp-btn--go.svelte-7z10yu.svelte-7z10yu{flex:1 1 auto;border-color:rgba(46, 200, 216, 0.55);background:rgba(46, 200, 216, 0.16);font-weight:600}.pp-btn--go.svelte-7z10yu.svelte-7z10yu:hover:not(:disabled){background:rgba(46, 200, 216, 0.26)}.pp-btn--accent.svelte-7z10yu.svelte-7z10yu{border-color:rgba(46, 200, 216, 0.55);background:rgba(46, 200, 216, 0.16);font-weight:600}.pp-btn--accent.svelte-7z10yu.svelte-7z10yu:hover:not(:disabled){background:rgba(46, 200, 216, 0.26)}.pp-btn--ghost.svelte-7z10yu.svelte-7z10yu{flex:0 0 auto}.pp-select.svelte-7z10yu.svelte-7z10yu{flex:1 1 auto;min-width:0;padding:0 22px 0 8px;cursor:pointer;appearance:none;background-image:url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23aab6bb' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 8px center}.pp-select.svelte-7z10yu option.svelte-7z10yu{color:#111}.pp-select.svelte-7z10yu.svelte-7z10yu:hover{background-color:color-mix(in srgb, currentColor 15%, transparent)}.pp-suggest.svelte-7z10yu.svelte-7z10yu{list-style:none;margin:0;padding:3px;max-height:190px;overflow-y:auto;border:1px solid color-mix(in srgb, currentColor 32%, transparent);border-radius:8px;background:color-mix(in srgb, currentColor 6%, #1b1f22 94%);position:absolute;left:0;right:0;top:47px;z-index:5}.pp-suggest.svelte-7z10yu li button.svelte-7z10yu{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;padding:4px 6px;border:none;border-radius:5px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.pp-suggest.svelte-7z10yu li button.svelte-7z10yu:hover{background:rgba(255, 255, 255, 0.1)}.pp-suggest.svelte-7z10yu li button small.svelte-7z10yu{font-size:10px;opacity:0.6}.pp-error.svelte-7z10yu.svelte-7z10yu{display:block;font-size:11px;color:#ff8a80}.pp-hint.svelte-7z10yu.svelte-7z10yu,.pp-src.svelte-7z10yu.svelte-7z10yu{display:block;font-size:11px;line-height:1.4}.pp-src.svelte-7z10yu.svelte-7z10yu{font-size:10.5px}.pp-src.svelte-7z10yu a.svelte-7z10yu{color:inherit;text-decoration:underline;text-decoration-color:rgba(46, 200, 216, 0.6)}.pp-result.svelte-7z10yu.svelte-7z10yu{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid color-mix(in srgb, currentColor 14%, transparent)}.pp-ports.svelte-7z10yu.svelte-7z10yu{display:flex;align-items:baseline;gap:6px;font-size:13px;font-weight:600;line-height:1.25}.pp-port.svelte-7z10yu.svelte-7z10yu{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp-arrow.svelte-7z10yu.svelte-7z10yu{flex:0 0 auto;color:#2ec8d8;font-weight:400}.pp-countries.svelte-7z10yu.svelte-7z10yu{margin-top:-3px;font-size:10.5px}.pp-stats.svelte-7z10yu.svelte-7z10yu{display:flex;border:1px solid color-mix(in srgb, currentColor 14%, transparent);border-radius:8px;overflow:hidden;background:color-mix(in srgb, currentColor 5%, transparent)}.pp-stat.svelte-7z10yu.svelte-7z10yu{flex:1 1 0;min-width:0;padding:6px 4px 5px;text-align:center}.pp-stat.svelte-7z10yu.svelte-7z10yu:first-child{flex:0.8 1 0}.pp-stat.svelte-7z10yu.svelte-7z10yu:nth-child(2){flex:1.15 1 0}.pp-stat.svelte-7z10yu.svelte-7z10yu:last-child{flex:1.25 1 0;padding-left:2px;padding-right:2px}.pp-stat.svelte-7z10yu+.pp-stat.svelte-7z10yu{border-left:1px solid color-mix(in srgb, currentColor 14%, transparent)}.pp-stat.svelte-7z10yu b.svelte-7z10yu{display:block;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pp-stat.svelte-7z10yu small.svelte-7z10yu{display:block;margin-top:1px;font-size:9px;text-transform:uppercase;letter-spacing:0.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pp-dim.svelte-7z10yu.svelte-7z10yu{font-size:10px;font-weight:400;opacity:0.85}.pp-actions.svelte-7z10yu.svelte-7z10yu{display:flex;align-items:center;gap:6px}");
}

function get_each_context(ctx, list, i) {
	const child_ctx = ctx.slice();
	child_ctx[57] = list[i];
	return child_ctx;
}

// (69:8) {#if openFor && suggestions.length}
function create_if_block_6(ctx) {
	let ul;
	let each_blocks = [];
	let each_1_lookup = new Map();
	let each_value = ensure_array_like(/*suggestions*/ ctx[9]);
	const get_key = ctx => /*s*/ ctx[57].unlocode || /*s*/ ctx[57].name;

	for (let i = 0; i < each_value.length; i += 1) {
		let child_ctx = get_each_context(ctx, each_value, i);
		let key = get_key(child_ctx);
		each_1_lookup.set(key, each_blocks[i] = create_each_block(key, child_ctx));
	}

	return {
		c() {
			ul = element("ul");

			for (let i = 0; i < each_blocks.length; i += 1) {
				each_blocks[i].c();
			}

			attr(ul, "class", "pp-suggest svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, ul, anchor);

			for (let i = 0; i < each_blocks.length; i += 1) {
				if (each_blocks[i]) {
					each_blocks[i].m(ul, null);
				}
			}
		},
		p(ctx, dirty) {
			if (dirty[0] & /*pick, suggestions*/ 1049088) {
				each_value = ensure_array_like(/*suggestions*/ ctx[9]);
				each_blocks = update_keyed_each(each_blocks, dirty, get_key, 1, ctx, each_value, each_1_lookup, ul, destroy_block, create_each_block, null, get_each_context);
			}
		},
		d(detaching) {
			if (detaching) {
				detach(ul);
			}

			for (let i = 0; i < each_blocks.length; i += 1) {
				each_blocks[i].d();
			}
		}
	};
}

// (71:16) {#each suggestions as s (s.unlocode || s.name)}
function create_each_block(key_1, ctx) {
	let li;
	let button;
	let b;
	let t0_value = /*s*/ ctx[57].name + "";
	let t0;
	let t1;
	let small;
	let t2_value = /*s*/ ctx[57].country + "";
	let t2;

	let t3_value = (/*s*/ ctx[57].unlocode
	? ` · ${/*s*/ ctx[57].unlocode}`
	: '') + "";

	let t3;
	let t4;
	let mounted;
	let dispose;

	function click_handler_1() {
		return /*click_handler_1*/ ctx[36](/*s*/ ctx[57]);
	}

	return {
		key: key_1,
		first: null,
		c() {
			li = element("li");
			button = element("button");
			b = element("b");
			t0 = text(t0_value);
			t1 = space();
			small = element("small");
			t2 = text(t2_value);
			t3 = text(t3_value);
			t4 = space();
			attr(small, "class", "svelte-7z10yu");
			attr(button, "class", "svelte-7z10yu");
			this.first = li;
		},
		m(target, anchor) {
			insert(target, li, anchor);
			append(li, button);
			append(button, b);
			append(b, t0);
			append(button, t1);
			append(button, small);
			append(small, t2);
			append(small, t3);
			append(li, t4);

			if (!mounted) {
				dispose = listen(button, "click", click_handler_1);
				mounted = true;
			}
		},
		p(new_ctx, dirty) {
			ctx = new_ctx;
			if (dirty[0] & /*suggestions*/ 512 && t0_value !== (t0_value = /*s*/ ctx[57].name + "")) set_data(t0, t0_value);
			if (dirty[0] & /*suggestions*/ 512 && t2_value !== (t2_value = /*s*/ ctx[57].country + "")) set_data(t2, t2_value);

			if (dirty[0] & /*suggestions*/ 512 && t3_value !== (t3_value = (/*s*/ ctx[57].unlocode
			? ` · ${/*s*/ ctx[57].unlocode}`
			: '') + "")) set_data(t3, t3_value);
		},
		d(detaching) {
			if (detaching) {
				detach(li);
			}

			mounted = false;
			dispose();
		}
	};
}

// (83:4) {#if error}
function create_if_block_5(ctx) {
	let small;
	let t;

	return {
		c() {
			small = element("small");
			t = text(/*error*/ ctx[12]);
			attr(small, "class", "pp-error svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, small, anchor);
			append(small, t);
		},
		p(ctx, dirty) {
			if (dirty[0] & /*error*/ 4096) set_data(t, /*error*/ ctx[12]);
		},
		d(detaching) {
			if (detaching) {
				detach(small);
			}
		}
	};
}

// (86:4) {#if hint}
function create_if_block_4(ctx) {
	let small;
	let t;

	return {
		c() {
			small = element("small");
			t = text(/*hint*/ ctx[13]);
			attr(small, "class", "pp-hint svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, small, anchor);
			append(small, t);
		},
		p(ctx, dirty) {
			if (dirty[0] & /*hint*/ 8192) set_data(t, /*hint*/ ctx[13]);
		},
		d(detaching) {
			if (detaching) {
				detach(small);
			}
		}
	};
}

// (131:33) 
function create_if_block_3(ctx) {
	let small;

	return {
		c() {
			small = element("small");
			small.textContent = "Pick two ports — the route follows shipping lanes, with distance and ETA.";
			attr(small, "class", "pp-hint svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, small, anchor);
		},
		p: noop,
		d(detaching) {
			if (detaching) {
				detach(small);
			}
		}
	};
}

// (90:4) {#if route}
function create_if_block(ctx) {
	let div7;
	let div0;
	let span0;
	let t0_value = /*route*/ ctx[1].route.from.name + "";
	let t0;
	let t1;
	let span1;
	let t3;
	let span2;
	let t4_value = /*route*/ ctx[1].route.to.name + "";
	let t4;
	let t5;
	let div1;
	let t6_value = /*route*/ ctx[1].route.from.country + "";
	let t6;
	let t7;
	let t8_value = /*route*/ ctx[1].route.to.country + "";
	let t8;
	let t9;
	let div5;
	let div2;
	let b0;

	let t10_value = (/*hasDistance*/ ctx[4]
	? Math.round(/*route*/ ctx[1].distance_nm).toLocaleString('en-US')
	: '—') + "";

	let t10;
	let t11;
	let small0;
	let t13;
	let div3;
	let b1;
	let t14_value = (/*hasDistance*/ ctx[4] ? /*durationLabel*/ ctx[15] : '—') + "";
	let t14;
	let t15;
	let small1;
	let t16;
	let t17;
	let t18;
	let t19;
	let div4;
	let b2;
	let t20_value = (/*hasDistance*/ ctx[4] ? /*etaLabel*/ ctx[14] : '—') + "";
	let t20;
	let t21;
	let small2;
	let t23;
	let div6;
	let button0;
	let t25;
	let select;
	let option0;
	let option1;
	let option2;
	let option3;
	let option4;
	let option5;
	let option6;
	let t33;
	let button1;
	let t34;
	let button1_disabled_value;
	let t35;
	let mounted;
	let dispose;
	let if_block0 = /*hasDistance*/ ctx[4] && create_if_block_2();
	let if_block1 = /*exportDone*/ ctx[6] && create_if_block_1(ctx);

	return {
		c() {
			div7 = element("div");
			div0 = element("div");
			span0 = element("span");
			t0 = text(t0_value);
			t1 = space();
			span1 = element("span");
			span1.textContent = "→";
			t3 = space();
			span2 = element("span");
			t4 = text(t4_value);
			t5 = space();
			div1 = element("div");
			t6 = text(t6_value);
			t7 = text(" · ");
			t8 = text(t8_value);
			t9 = space();
			div5 = element("div");
			div2 = element("div");
			b0 = element("b");
			t10 = text(t10_value);
			if (if_block0) if_block0.c();
			t11 = space();
			small0 = element("small");
			small0.textContent = "distance";
			t13 = space();
			div3 = element("div");
			b1 = element("b");
			t14 = text(t14_value);
			t15 = space();
			small1 = element("small");
			t16 = text("time at ");
			t17 = text(/*speed*/ ctx[0]);
			t18 = text(" kn");
			t19 = space();
			div4 = element("div");
			b2 = element("b");
			t20 = text(t20_value);
			t21 = space();
			small2 = element("small");
			small2.textContent = "ETA · UTC";
			t23 = space();
			div6 = element("div");
			button0 = element("button");
			button0.textContent = "Zoom";
			t25 = space();
			select = element("select");
			option0 = element("option");
			option0.textContent = "GPX";
			option1 = element("option");
			option1.textContent = "RTZ · ECDIS";
			option2 = element("option");
			option2.textContent = "RTZ · container";
			option3 = element("option");
			option3.textContent = "RTZ · Furuno";
			option4 = element("option");
			option4.textContent = "JRC sheet";
			option5 = element("option");
			option5.textContent = "CSV";
			option6 = element("option");
			option6.textContent = "KML";
			t33 = space();
			button1 = element("button");
			t34 = text("Download");
			t35 = space();
			if (if_block1) if_block1.c();
			attr(span0, "class", "pp-port svelte-7z10yu");
			attr(span1, "class", "pp-arrow svelte-7z10yu");
			attr(span2, "class", "pp-port svelte-7z10yu");
			attr(div0, "class", "pp-ports svelte-7z10yu");
			attr(div1, "class", "pp-countries svelte-7z10yu");
			attr(b0, "class", "svelte-7z10yu");
			attr(small0, "class", "svelte-7z10yu");
			attr(div2, "class", "pp-stat svelte-7z10yu");
			attr(b1, "class", "svelte-7z10yu");
			attr(small1, "class", "svelte-7z10yu");
			attr(div3, "class", "pp-stat svelte-7z10yu");
			attr(b2, "class", "svelte-7z10yu");
			attr(small2, "class", "svelte-7z10yu");
			attr(div4, "class", "pp-stat svelte-7z10yu");
			attr(div5, "class", "pp-stats svelte-7z10yu");
			attr(button0, "class", "pp-btn pp-btn--ghost svelte-7z10yu");
			option0.__value = "gpx";
			set_input_value(option0, option0.__value);
			attr(option0, "class", "svelte-7z10yu");
			option1.__value = "rtz11";
			set_input_value(option1, option1.__value);
			attr(option1, "class", "svelte-7z10yu");
			option2.__value = "rtzp";
			set_input_value(option2, option2.__value);
			attr(option2, "class", "svelte-7z10yu");
			option3.__value = "furuno";
			set_input_value(option3, option3.__value);
			attr(option3, "class", "svelte-7z10yu");
			option4.__value = "jrc";
			set_input_value(option4, option4.__value);
			attr(option4, "class", "svelte-7z10yu");
			option5.__value = "csv";
			set_input_value(option5, option5.__value);
			attr(option5, "class", "svelte-7z10yu");
			option6.__value = "kml";
			set_input_value(option6, option6.__value);
			attr(option6, "class", "svelte-7z10yu");
			attr(select, "class", "pp-select svelte-7z10yu");
			attr(select, "aria-label", "Export format");
			if (/*exportFormat*/ ctx[5] === void 0) add_render_callback(() => /*select_change_handler*/ ctx[37].call(select));
			attr(button1, "class", "pp-btn pp-btn--accent svelte-7z10yu");
			button1.disabled = button1_disabled_value = !/*hasDistance*/ ctx[4];
			attr(div6, "class", "pp-actions svelte-7z10yu");
			attr(div7, "class", "pp-result svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, div7, anchor);
			append(div7, div0);
			append(div0, span0);
			append(span0, t0);
			append(div0, t1);
			append(div0, span1);
			append(div0, t3);
			append(div0, span2);
			append(span2, t4);
			append(div7, t5);
			append(div7, div1);
			append(div1, t6);
			append(div1, t7);
			append(div1, t8);
			append(div7, t9);
			append(div7, div5);
			append(div5, div2);
			append(div2, b0);
			append(b0, t10);
			if (if_block0) if_block0.m(b0, null);
			append(div2, t11);
			append(div2, small0);
			append(div5, t13);
			append(div5, div3);
			append(div3, b1);
			append(b1, t14);
			append(div3, t15);
			append(div3, small1);
			append(small1, t16);
			append(small1, t17);
			append(small1, t18);
			append(div5, t19);
			append(div5, div4);
			append(div4, b2);
			append(b2, t20);
			append(div4, t21);
			append(div4, small2);
			append(div7, t23);
			append(div7, div6);
			append(div6, button0);
			append(div6, t25);
			append(div6, select);
			append(select, option0);
			append(select, option1);
			append(select, option2);
			append(select, option3);
			append(select, option4);
			append(select, option5);
			append(select, option6);
			select_option(select, /*exportFormat*/ ctx[5], true);
			append(div6, t33);
			append(div6, button1);
			append(button1, t34);
			append(div7, t35);
			if (if_block1) if_block1.m(div7, null);

			if (!mounted) {
				dispose = [
					listen(button0, "click", /*fit*/ ctx[22]),
					listen(select, "change", /*select_change_handler*/ ctx[37]),
					listen(button1, "click", /*download*/ ctx[17])
				];

				mounted = true;
			}
		},
		p(ctx, dirty) {
			if (dirty[0] & /*route*/ 2 && t0_value !== (t0_value = /*route*/ ctx[1].route.from.name + "")) set_data(t0, t0_value);
			if (dirty[0] & /*route*/ 2 && t4_value !== (t4_value = /*route*/ ctx[1].route.to.name + "")) set_data(t4, t4_value);
			if (dirty[0] & /*route*/ 2 && t6_value !== (t6_value = /*route*/ ctx[1].route.from.country + "")) set_data(t6, t6_value);
			if (dirty[0] & /*route*/ 2 && t8_value !== (t8_value = /*route*/ ctx[1].route.to.country + "")) set_data(t8, t8_value);

			if (dirty[0] & /*hasDistance, route*/ 18 && t10_value !== (t10_value = (/*hasDistance*/ ctx[4]
			? Math.round(/*route*/ ctx[1].distance_nm).toLocaleString('en-US')
			: '—') + "")) set_data(t10, t10_value);

			if (/*hasDistance*/ ctx[4]) {
				if (if_block0) ; else {
					if_block0 = create_if_block_2();
					if_block0.c();
					if_block0.m(b0, null);
				}
			} else if (if_block0) {
				if_block0.d(1);
				if_block0 = null;
			}

			if (dirty[0] & /*hasDistance, durationLabel*/ 32784 && t14_value !== (t14_value = (/*hasDistance*/ ctx[4] ? /*durationLabel*/ ctx[15] : '—') + "")) set_data(t14, t14_value);
			if (dirty[0] & /*speed*/ 1) set_data(t17, /*speed*/ ctx[0]);
			if (dirty[0] & /*hasDistance, etaLabel*/ 16400 && t20_value !== (t20_value = (/*hasDistance*/ ctx[4] ? /*etaLabel*/ ctx[14] : '—') + "")) set_data(t20, t20_value);

			if (dirty[0] & /*exportFormat*/ 32) {
				select_option(select, /*exportFormat*/ ctx[5]);
			}

			if (dirty[0] & /*hasDistance*/ 16 && button1_disabled_value !== (button1_disabled_value = !/*hasDistance*/ ctx[4])) {
				button1.disabled = button1_disabled_value;
			}

			if (/*exportDone*/ ctx[6]) {
				if (if_block1) {
					if_block1.p(ctx, dirty);
				} else {
					if_block1 = create_if_block_1(ctx);
					if_block1.c();
					if_block1.m(div7, null);
				}
			} else if (if_block1) {
				if_block1.d(1);
				if_block1 = null;
			}
		},
		d(detaching) {
			if (detaching) {
				detach(div7);
			}

			if (if_block0) if_block0.d();
			if (if_block1) if_block1.d();
			mounted = false;
			run_all(dispose);
		}
	};
}

// (101:100) {#if hasDistance}
function create_if_block_2(ctx) {
	let span;

	return {
		c() {
			span = element("span");
			span.textContent = "NM";
			attr(span, "class", "pp-dim svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, span, anchor);
		},
		d(detaching) {
			if (detaching) {
				detach(span);
			}
		}
	};
}

// (127:12) {#if exportDone}
function create_if_block_1(ctx) {
	let small;
	let t;

	return {
		c() {
			small = element("small");
			t = text(/*exportDone*/ ctx[6]);
			attr(small, "class", "pp-hint svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, small, anchor);
			append(small, t);
		},
		p(ctx, dirty) {
			if (dirty[0] & /*exportDone*/ 64) set_data(t, /*exportDone*/ ctx[6]);
		},
		d(detaching) {
			if (detaching) {
				detach(small);
			}
		}
	};
}

function create_fragment(ctx) {
	let div0;
	let t1;
	let section;
	let div1;
	let t3;
	let div5;
	let div2;
	let label0;
	let span0;
	let t5;
	let input0;
	let t6;
	let button0;
	let t8;
	let label1;
	let span1;
	let t10;
	let input1;
	let t11;
	let div3;
	let label2;
	let span2;
	let t13;
	let span4;
	let input2;
	let t14;
	let span3;
	let t16;
	let button1;
	let t17_value = (/*loading*/ ctx[11] ? 'Building…' : 'Build route') + "";
	let t17;
	let t18;
	let div4;
	let span5;
	let t20;
	let input3;
	let t21;
	let input4;
	let t22;
	let t23;
	let t24;
	let t25;
	let t26;
	let small;
	let t27;
	let a;
	let t28;
	let mounted;
	let dispose;
	let if_block0 = /*openFor*/ ctx[10] && /*suggestions*/ ctx[9].length && create_if_block_6(ctx);
	let if_block1 = /*error*/ ctx[12] && create_if_block_5(ctx);
	let if_block2 = /*hint*/ ctx[13] && create_if_block_4(ctx);

	function select_block_type(ctx, dirty) {
		if (/*route*/ ctx[1]) return create_if_block;
		if (!/*loading*/ ctx[11] && !/*error*/ ctx[12]) return create_if_block_3;
	}

	let current_block_type = select_block_type(ctx);
	let if_block3 = current_block_type && current_block_type(ctx);

	return {
		c() {
			div0 = element("div");
			div0.textContent = `${/*title*/ ctx[16]}`;
			t1 = space();
			section = element("section");
			div1 = element("div");
			div1.textContent = `${/*title*/ ctx[16]}`;
			t3 = space();
			div5 = element("div");
			div2 = element("div");
			label0 = element("label");
			span0 = element("span");
			span0.textContent = "From";
			t5 = space();
			input0 = element("input");
			t6 = space();
			button0 = element("button");
			button0.textContent = "⇄";
			t8 = space();
			label1 = element("label");
			span1 = element("span");
			span1.textContent = "To";
			t10 = space();
			input1 = element("input");
			t11 = space();
			div3 = element("div");
			label2 = element("label");
			span2 = element("span");
			span2.textContent = "Speed";
			t13 = space();
			span4 = element("span");
			input2 = element("input");
			t14 = space();
			span3 = element("span");
			span3.textContent = "kn";
			t16 = space();
			button1 = element("button");
			t17 = text(t17_value);
			t18 = space();
			div4 = element("div");
			span5 = element("span");
			span5.textContent = "Departure · UTC";
			t20 = space();
			input3 = element("input");
			t21 = space();
			input4 = element("input");
			t22 = space();
			if (if_block0) if_block0.c();
			t23 = space();
			if (if_block1) if_block1.c();
			t24 = space();
			if (if_block2) if_block2.c();
			t25 = space();
			if (if_block3) if_block3.c();
			t26 = space();
			small = element("small");
			t27 = text("Route calculated on ");
			a = element("a");
			t28 = text("floten.app");
			attr(div0, "class", "plugin__mobile-header");
			attr(div1, "class", "plugin__title plugin__title--chevron-back");
			attr(span0, "class", "pp-label svelte-7z10yu");
			attr(input0, "class", "pp-input svelte-7z10yu");
			attr(input0, "placeholder", "Rotterdam");
			attr(input0, "autocomplete", "off");
			attr(input0, "spellcheck", "false");
			attr(label0, "class", "pp-field svelte-7z10yu");
			attr(button0, "class", "pp-swap svelte-7z10yu");
			attr(button0, "title", "Swap ports");
			attr(button0, "aria-label", "Swap ports");
			attr(span1, "class", "pp-label svelte-7z10yu");
			attr(input1, "class", "pp-input svelte-7z10yu");
			attr(input1, "placeholder", "Singapore");
			attr(input1, "autocomplete", "off");
			attr(input1, "spellcheck", "false");
			attr(label1, "class", "pp-field svelte-7z10yu");
			attr(div2, "class", "pp-row svelte-7z10yu");
			attr(span2, "class", "pp-label svelte-7z10yu");
			attr(input2, "class", "pp-input pp-input--num svelte-7z10yu");
			attr(input2, "type", "number");
			attr(input2, "min", "4");
			attr(input2, "max", "30");
			attr(input2, "step", "0.5");
			attr(span3, "class", "pp-unit svelte-7z10yu");
			attr(span4, "class", "pp-speed svelte-7z10yu");
			attr(label2, "class", "pp-field pp-field--speed svelte-7z10yu");
			attr(button1, "class", "pp-btn pp-btn--go svelte-7z10yu");
			button1.disabled = /*loading*/ ctx[11];
			attr(div3, "class", "pp-row svelte-7z10yu");
			attr(span5, "class", "pp-label pp-label--inline svelte-7z10yu");
			attr(input3, "class", "pp-input pp-input--date svelte-7z10yu");
			attr(input3, "type", "date");
			attr(input3, "aria-label", "Departure date, UTC");
			attr(input4, "class", "pp-input pp-input--time svelte-7z10yu");
			attr(input4, "type", "time");
			attr(input4, "aria-label", "Departure time, UTC");
			attr(div4, "class", "pp-row pp-row--depart svelte-7z10yu");
			attr(div5, "class", "pp-form svelte-7z10yu");
			attr(a, "href", SITE_LINK);
			attr(a, "target", "_blank");
			attr(a, "rel", "noopener");
			attr(a, "class", "svelte-7z10yu");
			attr(small, "class", "pp-src svelte-7z10yu");
			attr(section, "class", "plugin__content pp svelte-7z10yu");
		},
		m(target, anchor) {
			insert(target, div0, anchor);
			insert(target, t1, anchor);
			insert(target, section, anchor);
			append(section, div1);
			append(section, t3);
			append(section, div5);
			append(div5, div2);
			append(div2, label0);
			append(label0, span0);
			append(label0, t5);
			append(label0, input0);
			set_input_value(input0, /*fromQuery*/ ctx[7]);
			append(div2, t6);
			append(div2, button0);
			append(div2, t8);
			append(div2, label1);
			append(label1, span1);
			append(label1, t10);
			append(label1, input1);
			set_input_value(input1, /*toQuery*/ ctx[8]);
			append(div5, t11);
			append(div5, div3);
			append(div3, label2);
			append(label2, span2);
			append(label2, t13);
			append(label2, span4);
			append(span4, input2);
			set_input_value(input2, /*speed*/ ctx[0]);
			append(span4, t14);
			append(span4, span3);
			append(div3, t16);
			append(div3, button1);
			append(button1, t17);
			append(div5, t18);
			append(div5, div4);
			append(div4, span5);
			append(div4, t20);
			append(div4, input3);
			set_input_value(input3, /*departDate*/ ctx[2]);
			append(div4, t21);
			append(div4, input4);
			set_input_value(input4, /*departTime*/ ctx[3]);
			append(div5, t22);
			if (if_block0) if_block0.m(div5, null);
			append(section, t23);
			if (if_block1) if_block1.m(section, null);
			append(section, t24);
			if (if_block2) if_block2.m(section, null);
			append(section, t25);
			if (if_block3) if_block3.m(section, null);
			append(section, t26);
			append(section, small);
			append(small, t27);
			append(small, a);
			append(a, t28);

			if (!mounted) {
				dispose = [
					listen(div1, "click", /*click_handler*/ ctx[26]),
					listen(input0, "input", /*input0_input_handler*/ ctx[27]),
					listen(input0, "input", /*input_handler*/ ctx[28]),
					listen(input0, "focus", /*focus_handler*/ ctx[29]),
					listen(button0, "click", /*swap*/ ctx[21]),
					listen(input1, "input", /*input1_input_handler*/ ctx[30]),
					listen(input1, "input", /*input_handler_1*/ ctx[31]),
					listen(input1, "focus", /*focus_handler_1*/ ctx[32]),
					listen(input2, "input", /*input2_input_handler*/ ctx[33]),
					listen(button1, "click", /*buildRoute*/ ctx[23]),
					listen(input3, "input", /*input3_input_handler*/ ctx[34]),
					listen(input4, "input", /*input4_input_handler*/ ctx[35])
				];

				mounted = true;
			}
		},
		p(ctx, dirty) {
			if (dirty[0] & /*fromQuery*/ 128 && input0.value !== /*fromQuery*/ ctx[7]) {
				set_input_value(input0, /*fromQuery*/ ctx[7]);
			}

			if (dirty[0] & /*toQuery*/ 256 && input1.value !== /*toQuery*/ ctx[8]) {
				set_input_value(input1, /*toQuery*/ ctx[8]);
			}

			if (dirty[0] & /*speed*/ 1 && to_number(input2.value) !== /*speed*/ ctx[0]) {
				set_input_value(input2, /*speed*/ ctx[0]);
			}

			if (dirty[0] & /*loading*/ 2048 && t17_value !== (t17_value = (/*loading*/ ctx[11] ? 'Building…' : 'Build route') + "")) set_data(t17, t17_value);

			if (dirty[0] & /*loading*/ 2048) {
				button1.disabled = /*loading*/ ctx[11];
			}

			if (dirty[0] & /*departDate*/ 4) {
				set_input_value(input3, /*departDate*/ ctx[2]);
			}

			if (dirty[0] & /*departTime*/ 8) {
				set_input_value(input4, /*departTime*/ ctx[3]);
			}

			if (/*openFor*/ ctx[10] && /*suggestions*/ ctx[9].length) {
				if (if_block0) {
					if_block0.p(ctx, dirty);
				} else {
					if_block0 = create_if_block_6(ctx);
					if_block0.c();
					if_block0.m(div5, null);
				}
			} else if (if_block0) {
				if_block0.d(1);
				if_block0 = null;
			}

			if (/*error*/ ctx[12]) {
				if (if_block1) {
					if_block1.p(ctx, dirty);
				} else {
					if_block1 = create_if_block_5(ctx);
					if_block1.c();
					if_block1.m(section, t24);
				}
			} else if (if_block1) {
				if_block1.d(1);
				if_block1 = null;
			}

			if (/*hint*/ ctx[13]) {
				if (if_block2) {
					if_block2.p(ctx, dirty);
				} else {
					if_block2 = create_if_block_4(ctx);
					if_block2.c();
					if_block2.m(section, t25);
				}
			} else if (if_block2) {
				if_block2.d(1);
				if_block2 = null;
			}

			if (current_block_type === (current_block_type = select_block_type(ctx)) && if_block3) {
				if_block3.p(ctx, dirty);
			} else {
				if (if_block3) if_block3.d(1);
				if_block3 = current_block_type && current_block_type(ctx);

				if (if_block3) {
					if_block3.c();
					if_block3.m(section, t26);
				}
			}
		},
		i: noop,
		o: noop,
		d(detaching) {
			if (detaching) {
				detach(div0);
				detach(t1);
				detach(section);
			}

			if (if_block0) if_block0.d();
			if (if_block1) if_block1.d();
			if (if_block2) if_block2.d();

			if (if_block3) {
				if_block3.d();
			}

			mounted = false;
			run_all(dispose);
		}
	};
}

const API = 'https://floten.app/api';
const SITE_LINK = 'https://floten.app/?utm_source=windy_plugin&utm_medium=plugin&utm_campaign=port2port';
const STORE = 'floten-p2p';
const SEARCH_DEBOUNCE_MS = 250;

function instance($$self, $$props, $$invalidate) {
	let departMs;
	let hasDistance;
	let etaHours;
	let durationLabel;
	let etaLabel;
	const { title } = config;
	let exportFormat = 'gpx';
	let exportDone = '';

	const download = () => {
		if (!route) return;
		const pts = route.waypoints.map(p => [p[1], p[0]]);
		const shortName = n => String(n || '').split(',')[0].trim();
		const base = `${shortName(route.route.from.name)} - ${shortName(route.route.to.name)}`;

		try {
			const out = buildExport(exportFormat, pts, base, { speed: Number(speed) || 0 });
			const blob = new Blob([out.bytes], { type: out.mime });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = out.fileName;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 5000);
			$$invalidate(6, exportDone = `${out.fileName} · ${Math.max(1, Math.round(out.bytes.length / 1024))} KB`);
		} catch(e) {
			$$invalidate(6, exportDone = 'Export failed: ' + (e && e.message));
		}
	};

	let fromQuery = 'Rotterdam';
	let toQuery = 'Singapore';
	let speed = 14;
	let suggestions = [];
	let openFor = null;
	let loading = false;
	let error = null;
	let hint = null;
	let route = null;
	const pad2 = n => String(n).padStart(2, '0');

	const nowUtc = () => {
		const d = new Date();

		return {
			date: `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`,
			time: `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`
		};
	};

	const start = nowUtc();
	let departDate = start.date;
	let departTime = start.time;
	let layerGroup = null;
	let renderer = null;
	let searchTimer = null;
	let searchSeq = 0;
	const leaflet = () => window.L;

	const fmtClock = iso => {
		const d = new Date(iso);
		const p = n => String(n).padStart(2, '0');
		return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${String(d.getUTCFullYear()).slice(-2)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}Z`;
	};

	const unwrapLongitudes = pts => {
		const out = [];
		let shift = 0;

		for (let i = 0; i < pts.length; i += 1) {
			let lon = pts[i][1] + shift;

			if (i > 0) {
				const prevLon = out[i - 1][1];

				while (lon - prevLon > 180) {
					lon -= 360;
					shift -= 360;
				}

				while (lon - prevLon < -180) {
					lon += 360;
					shift += 360;
				}
			}

			out.push([pts[i][0], lon]);
		}

		return out;
	};

	const routePath = () => route && Array.isArray(route.waypoints)
	? unwrapLongitudes(route.waypoints.map(p => [p[1], p[0]]))
	: [];

	const routeHasDistance = () => Boolean(route) && Number.isFinite(route.distance_nm) && route.distance_nm > 0;

	const save = () => {
		try {
			localStorage.setItem(STORE, JSON.stringify({ fromQuery, toQuery, speed }));
		} catch {
			
		}
	};

	const load = () => {
		try {
			const raw = localStorage.getItem(STORE);
			if (!raw) return;
			const v = JSON.parse(raw);
			if (typeof v.fromQuery === 'string') $$invalidate(7, fromQuery = v.fromQuery);
			if (typeof v.toQuery === 'string') $$invalidate(8, toQuery = v.toQuery);
			if (typeof v.speed === 'number') $$invalidate(0, speed = v.speed);
		} catch {
			
		}
	};

	const onType = which => {
		const q = which === 'from' ? fromQuery : toQuery;
		$$invalidate(10, openFor = which);
		if (searchTimer) clearTimeout(searchTimer);

		if (!q || q.trim().length < 2) {
			$$invalidate(9, suggestions = []);
			return;
		}

		searchTimer = setTimeout(() => void search(q, which), SEARCH_DEBOUNCE_MS);
	};

	const search = async (q, which) => {
		const seq = ++searchSeq;

		try {
			const res = await fetch(`${API}/ports/search?q=${encodeURIComponent(q.trim())}`, { headers: { accept: 'application/json' } });
			if (!res.ok) return;
			const data = await res.json();
			if (seq !== searchSeq || openFor !== which) return;
			$$invalidate(9, suggestions = (data.results || []).slice(0, 8));
		} catch {
			$$invalidate(9, suggestions = []);
		}
	};

	const openList = which => {
		$$invalidate(10, openFor = which);
		const q = which === 'from' ? fromQuery : toQuery;
		if (q && q.trim().length >= 2) void search(q, which);
	};

	const pick = p => {
		if (openFor === 'to') $$invalidate(8, toQuery = p.name); else $$invalidate(7, fromQuery = p.name);
		$$invalidate(9, suggestions = []);
		$$invalidate(10, openFor = null);
		save();
	};

	const swap = () => {
		const t = fromQuery;
		$$invalidate(7, fromQuery = toQuery);
		$$invalidate(8, toQuery = t);
		$$invalidate(9, suggestions = []);
		$$invalidate(10, openFor = null);
		save();
	};

	const clearShapes = () => {
		if (layerGroup) {
			layerGroup.remove();
			layerGroup = null;
		}
	};

	const ensureRenderer = () => {
		const l = leaflet();
		if (!l) return null;
		if (!renderer) renderer = l.canvas({ padding: 0.3 }).addTo(map);
		return renderer;
	};

	const fit = () => {
		const l = leaflet();
		if (!l || !routeHasDistance()) return;
		const pts = routePath();
		if (pts.length > 1) map.fitBounds(l.latLngBounds(pts).pad(0.12));
	};

	const draw = () => {
		const l = leaflet();
		if (!l || !routeHasDistance()) return;
		clearShapes();
		const r = ensureRenderer();
		layerGroup = l.layerGroup().addTo(map);
		const pts = routePath();

		l.polyline(pts, {
			renderer: r,
			color: '#2ec8d8',
			weight: 2.5,
			opacity: 0.95
		}).addTo(layerGroup);

		for (const port of [route.route.from, route.route.to]) {
			l.circleMarker([port.lat, port.lon], {
				renderer: r,
				radius: 4,
				color: '#0b1f24',
				weight: 1.5,
				fillColor: '#2ec8d8',
				fillOpacity: 1
			}).addTo(layerGroup);
		}

		fit();
	};

	const buildRoute = async () => {
		const from = fromQuery.trim();
		const to = toQuery.trim();

		if (!from || !to) {
			$$invalidate(12, error = 'Choose both ports first.');
			return;
		}

		$$invalidate(11, loading = true);
		$$invalidate(12, error = null);
		$$invalidate(9, suggestions = []);
		$$invalidate(10, openFor = null);

		try {
			const url = `${API}/ports/route?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
			const res = await fetch(url, { headers: { accept: 'application/json' } });
			const data = await res.json();

			if (!res.ok) {
				throw new Error(data && data.error
					? data.error
					: `Service answered ${res.status}`);
			}

			const data2 = data;

			if (!Number.isFinite(data2.distance_nm) || data2.distance_nm <= 0) {
				$$invalidate(1, route = null);
				clearShapes();
				$$invalidate(12, error = 'Same port on both ends — nothing to route.');
				return;
			}

			$$invalidate(1, route = data2);
			save();

			try {
				draw();
			} catch(drawErr) {
				$$invalidate(13, hint = `Route drawn partially: ${drawErr && drawErr.message
				? drawErr.message
				: 'map error'}`);
			}
		} catch(e) {
			$$invalidate(1, route = null);
			clearShapes();
			$$invalidate(12, error = e && e.message ? e.message : 'Route failed');
		} finally {
			$$invalidate(11, loading = false);
		}
	};

	onMount(() => {
		load();
	});

	onDestroy(() => {
		clearShapes();
		if (searchTimer) clearTimeout(searchTimer);
	});

	const click_handler = () => bcast.emit('rqstOpen', 'menu');

	function input0_input_handler() {
		fromQuery = this.value;
		$$invalidate(7, fromQuery);
	}

	const input_handler = () => onType('from');
	const focus_handler = () => openList('from');

	function input1_input_handler() {
		toQuery = this.value;
		$$invalidate(8, toQuery);
	}

	const input_handler_1 = () => onType('to');
	const focus_handler_1 = () => openList('to');

	function input2_input_handler() {
		speed = to_number(this.value);
		$$invalidate(0, speed);
	}

	function input3_input_handler() {
		departDate = this.value;
		$$invalidate(2, departDate);
	}

	function input4_input_handler() {
		departTime = this.value;
		$$invalidate(3, departTime);
	}

	const click_handler_1 = s => pick(s);

	function select_change_handler() {
		exportFormat = select_value(this);
		$$invalidate(5, exportFormat);
	}

	$$self.$$.update = () => {
		if ($$self.$$.dirty[0] & /*departDate, departTime*/ 12) {
			$$invalidate(25, departMs = (() => {
				if (!departDate || !departTime) return null;
				const ms = Date.parse(`${departDate}T${departTime}:00Z`);
				return Number.isFinite(ms) ? ms : null;
			})());
		}

		if ($$self.$$.dirty[0] & /*route*/ 2) {
			$$invalidate(4, hasDistance = Boolean(route) && Number.isFinite(route.distance_nm) && route.distance_nm > 0);
		}

		if ($$self.$$.dirty[0] & /*hasDistance, route, speed*/ 19) {
			$$invalidate(24, etaHours = hasDistance
			? route.distance_nm / Math.max(1, Number(speed) || 14)
			: null);
		}

		if ($$self.$$.dirty[0] & /*etaHours*/ 16777216) {
			$$invalidate(15, durationLabel = (() => {
				if (etaHours === null) return '—';
				const days = Math.floor(etaHours / 24);
				const rest = Math.floor(etaHours % 24);
				const minutes = Math.round(etaHours % 1 * 60);
				const tail = `${String(rest).padStart(2, '0')} h ${String(minutes).padStart(2, '0')} m`;
				return days > 0 ? `${days} d ${tail}` : tail;
			})());
		}

		if ($$self.$$.dirty[0] & /*departMs, etaHours*/ 50331648) {
			$$invalidate(14, etaLabel = (() => {
				if (departMs === null || etaHours === null) return '—';
				return fmtClock(new Date(departMs + etaHours * 3600 * 1000).toISOString());
			})());
		}
	};

	routePath();

	return [
		speed,
		route,
		departDate,
		departTime,
		hasDistance,
		exportFormat,
		exportDone,
		fromQuery,
		toQuery,
		suggestions,
		openFor,
		loading,
		error,
		hint,
		etaLabel,
		durationLabel,
		title,
		download,
		onType,
		openList,
		pick,
		swap,
		fit,
		buildRoute,
		etaHours,
		departMs,
		click_handler,
		input0_input_handler,
		input_handler,
		focus_handler,
		input1_input_handler,
		input_handler_1,
		focus_handler_1,
		input2_input_handler,
		input3_input_handler,
		input4_input_handler,
		click_handler_1,
		select_change_handler
	];
}

class Plugin extends SvelteComponent {
	constructor(options) {
		super();
		init(this, options, instance, create_fragment, safe_not_equal, {}, add_css, [-1, -1]);
	}
}


// transformCode: Export statement was modified
export { __pluginConfig, Plugin as default };
//# sourceMappingURL=plugin.js.map
