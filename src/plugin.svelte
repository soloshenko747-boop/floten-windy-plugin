<div class="plugin__mobile-header">
    { title }
</div>
<section class="plugin__content pp">
    <div
        class="plugin__title plugin__title--chevron-back"
        on:click={ () => bcast.emit('rqstOpen', 'menu') }
    >
        { title }
    </div>

    <div class="pp-form">
        <div class="pp-row">
            <label class="pp-field">
                <span class="pp-label">From</span>
                <input
                    class="pp-input"
                    bind:value={ fromQuery }
                    on:input={ () => onType('from') }
                    on:focus={ () => openList('from') }
                    placeholder="Rotterdam"
                    autocomplete="off"
                    spellcheck="false"
                />
            </label>

            <button class="pp-swap" title="Swap ports" aria-label="Swap ports" on:click={ swap }>⇄</button>

            <label class="pp-field">
                <span class="pp-label">To</span>
                <input
                    class="pp-input"
                    bind:value={ toQuery }
                    on:input={ () => onType('to') }
                    on:focus={ () => openList('to') }
                    placeholder="Singapore"
                    autocomplete="off"
                    spellcheck="false"
                />
            </label>
        </div>

        <div class="pp-row">
            <label class="pp-field pp-field--speed">
                <span class="pp-label">Speed</span>
                <span class="pp-speed">
                    <input
                        class="pp-input pp-input--num"
                        type="number"
                        min="4"
                        max="30"
                        step="0.5"
                        bind:value={ speed }
                    />
                    <span class="pp-unit">kn</span>
                </span>
            </label>
            <button class="pp-btn pp-btn--go" on:click={ buildRoute } disabled={ loading }>
                { loading ? 'Building…' : 'Build route' }
            </button>
        </div>

        <div class="pp-row pp-row--depart">
            <span class="pp-label pp-label--inline">Departure · UTC</span>
            <input class="pp-input pp-input--date" type="date" bind:value={ departDate } aria-label="Departure date, UTC" />
            <input class="pp-input pp-input--time" type="time" bind:value={ departTime } aria-label="Departure time, UTC" />
        </div>

        {#if openFor && suggestions.length}
            <ul class="pp-suggest">
                {#each suggestions as s (s.unlocode || s.name)}
                    <li>
                        <button on:click={ () => pick(s) }>
                            <b>{ s.name }</b>
                            <small>{ s.country }{ s.unlocode ? ` · ${s.unlocode}` : '' }</small>
                        </button>
                    </li>
                {/each}
            </ul>
        {/if}
    </div>

    {#if error}
        <small class="pp-error">{ error }</small>
    {/if}
    {#if hint}
        <small class="pp-hint">{ hint }</small>
    {/if}

    {#if route}
        <div class="pp-result">
            <div class="pp-ports">
                <span class="pp-port">{ route.route.from.name }</span>
                <span class="pp-arrow">→</span>
                <span class="pp-port">{ route.route.to.name }</span>
            </div>
            <div class="pp-countries">{ route.route.from.country } · { route.route.to.country }</div>

            <div class="pp-stats">
                <div class="pp-stat">
                    <b>{ hasDistance ? Math.round(route.distance_nm).toLocaleString('en-US') : '—' }{#if hasDistance}<span class="pp-dim"> NM</span>{/if}</b>
                    <small>distance</small>
                </div>
                <div class="pp-stat">
                    <b>{ hasDistance ? durationLabel : '—' }</b>
                    <small>time at { speed } kn</small>
                </div>
                <div class="pp-stat">
                    <b>{ hasDistance ? etaLabel : '—' }</b>
                    <small>ETA · UTC</small>
                </div>
            </div>

            <div class="pp-actions">
                <button class="pp-btn pp-btn--ghost" on:click={ fit }>Zoom</button>
                <select class="pp-select" bind:value={ exportFormat } aria-label="Export format">
                    <option value="gpx">GPX</option>
                    <option value="rtz11">RTZ · ECDIS</option>
                    <option value="rtzp">RTZ · container</option>
                    <option value="furuno">RTZ · Furuno</option>
                    <option value="jrc">JRC sheet</option>
                    <option value="csv">CSV</option>
                    <option value="kml">KML</option>
                </select>
                <button class="pp-btn pp-btn--accent" on:click={ download } disabled={ !hasDistance }>Download</button>
            </div>
            {#if exportDone}
                <small class="pp-hint">{ exportDone }</small>
            {/if}
        </div>
    {:else if !loading && !error}
        <small class="pp-hint">Pick two ports — the route follows shipping lanes, with distance and ETA.</small>
    {/if}

    <small class="pp-src">
        Route calculated on <a href={ SITE_LINK } target="_blank" rel="noopener">floten.app</a>
    </small>
</section>

<script lang="ts">
    import bcast from '@windy/broadcast';
    import { map } from '@windy/map';
    import { onDestroy, onMount } from 'svelte';

    // @ts-ignore — модуль на чистом JS, чтобы его же можно было тестировать в Node
    import { buildExport } from './exporters.mjs';
    import config from './pluginConfig';

    const { title } = config;

    const API = 'https://floten.app/api';
    // Метка, чтобы в счётчике floten.app было видно переходы из плагина.
    const SITE_LINK = 'https://floten.app/?utm_source=windy_plugin&utm_medium=plugin&utm_campaign=port2port';
    const STORE = 'floten-p2p';
    const SEARCH_DEBOUNCE_MS = 250;

    // Форматы выгрузки: gpx, rtz11, furuno, jrc, csv, kml (см. src/exporters.mjs).
    let exportFormat = 'gpx';
    let exportDone = '';

    const download = () => {
        if (!route) return;
        // API отдаёт [lon, lat], форматы ждут [lat, lon].
        const pts: number[][] = route.waypoints.map((p) => [p[1], p[0]]);
        const shortName = (n: string) => String(n || '').split(',')[0].trim();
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
            exportDone = `${out.fileName} · ${Math.max(1, Math.round(out.bytes.length / 1024))} KB`;
        } catch (e) {
            exportDone = 'Export failed: ' + (e && (e as Error).message);
        }
    };

    type Port = {
        name: string;
        country: string;
        unlocode?: string;
        lat: number;
        lon: number;
    };

    type Route = {
        route: { from: Port; to: Port };
        distance_nm: number;
        duration_h: number;
        num_waypoints: number;
        waypoints: number[][];
        source?: string;
    };

    let fromQuery = 'Rotterdam';
    let toQuery = 'Singapore';
    let speed = 14;

    let suggestions: Port[] = [];
    let openFor: 'from' | 'to' | null = null;
    let loading = false;
    let error: string | null = null;
    let hint: string | null = null;
    let route: Route | null = null;

    // Отход задаётся вручную и по умолчанию равен текущему времени UTC:
    // маршрут часто считают заранее, а ETA нужна от планируемого времени старта.
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const nowUtc = () => {
        const d = new Date();
        return {
            date: `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`,
            time: `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`,
        };
    };
    const start = nowUtc();
    let departDate = start.date;
    let departTime = start.time;

    let layerGroup: any = null;
    let renderer: any = null;
    let searchTimer: ReturnType<typeof setTimeout> | null = null;
    let searchSeq = 0;

    const leaflet = () => (window as any).L;

    const fmtClock = (iso: string) => {
        const d = new Date(iso);
        const p = (n: number) => String(n).padStart(2, '0');
        return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${String(d.getUTCFullYear()).slice(-2)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}Z`;
    };

    // ETA считаем из заданного отхода и чистой дистанции по скорости —
    // без течений и погоды: плагин показывает то, что посчитано здесь.
    // Маршрут через 180-й меридиан приходит «сырым»: соседние точки оказываются
    // в 277–309° друг от друга, и линия обходит глобус (в 2–3 раза длиннее).
    // Долготы разворачиваем в непрерывную последовательность — Leaflet спокойно
    // рисует значения за 180 и fitBounds по ним тоже работает.
    const unwrapLongitudes = (pts: number[][]): number[][] => {
        const out: number[][] = [];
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

    // API отдаёт [lon, lat], карте нужны [lat, lon] — и уже развёрнутые.
    // Считаем и в реактивной переменной (для разметки), и функцией: draw()/fit()
    // вызываются сразу после присвоения route, когда `$:` ещё не пересчитано.
    const routePath = (): number[][] =>
        route && Array.isArray(route.waypoints)
            ? unwrapLongitudes(route.waypoints.map((p) => [p[1], p[0]]))
            : [];
    const routeHasDistance = (): boolean =>
        Boolean(route) && Number.isFinite(route!.distance_nm) && route!.distance_nm > 0;

    $: pathPoints = routePath();

    $: departMs = (() => {
        if (!departDate || !departTime) return null;
        const ms = Date.parse(`${departDate}T${departTime}:00Z`);
        return Number.isFinite(ms) ? ms : null;
    })();

    $: hasDistance = Boolean(route) && Number.isFinite(route!.distance_nm) && route!.distance_nm > 0;

    $: etaHours = hasDistance
        ? route!.distance_nm / Math.max(1, Number(speed) || 14)
        : null;

    $: durationLabel = (() => {
        if (etaHours === null) return '—';
        const days = Math.floor(etaHours / 24);
        const rest = Math.floor(etaHours % 24);
        const minutes = Math.round((etaHours % 1) * 60);
        const tail = `${String(rest).padStart(2, '0')} h ${String(minutes).padStart(2, '0')} m`;
        return days > 0 ? `${days} d ${tail}` : tail;
    })();

    $: etaLabel = (() => {
        if (departMs === null || etaHours === null) return '—';
        return fmtClock(new Date(departMs + etaHours * 3600 * 1000).toISOString());
    })();

    const save = () => {
        try {
            localStorage.setItem(STORE, JSON.stringify({ fromQuery, toQuery, speed }));
        } catch {
            /* приватный режим — просто не запоминаем */
        }
    };

    const load = () => {
        try {
            const raw = localStorage.getItem(STORE);
            if (!raw) return;
            const v = JSON.parse(raw);
            if (typeof v.fromQuery === 'string') fromQuery = v.fromQuery;
            if (typeof v.toQuery === 'string') toQuery = v.toQuery;
            if (typeof v.speed === 'number') speed = v.speed;
        } catch {
            /* игнорируем битое значение */
        }
    };

    const onType = (which: 'from' | 'to') => {
        const q = which === 'from' ? fromQuery : toQuery;
        openFor = which;
        if (searchTimer) clearTimeout(searchTimer);
        if (!q || q.trim().length < 2) {
            suggestions = [];
            return;
        }
        searchTimer = setTimeout(() => void search(q, which), SEARCH_DEBOUNCE_MS);
    };

    const search = async (q: string, which: 'from' | 'to') => {
        const seq = ++searchSeq;
        try {
            const res = await fetch(`${API}/ports/search?q=${encodeURIComponent(q.trim())}`, {
                headers: { accept: 'application/json' },
            });
            if (!res.ok) return;
            const data = await res.json();
            // Пока запрос шёл, пользователь мог продолжить печатать.
            if (seq !== searchSeq || openFor !== which) return;
            suggestions = (data.results || []).slice(0, 8);
        } catch {
            suggestions = [];
        }
    };

    const openList = (which: 'from' | 'to') => {
        openFor = which;
        const q = which === 'from' ? fromQuery : toQuery;
        if (q && q.trim().length >= 2) void search(q, which);
    };

    const pick = (p: Port) => {
        if (openFor === 'to') toQuery = p.name;
        else fromQuery = p.name;
        suggestions = [];
        openFor = null;
        save();
    };

    const swap = () => {
        const t = fromQuery;
        fromQuery = toQuery;
        toQuery = t;
        suggestions = [];
        openFor = null;
        save();
    };

    const clearShapes = () => {
        if (layerGroup) {
            layerGroup.remove();
            layerGroup = null;
        }
    };

    // Windy рисует векторы через Leaflet GL: без явного canvas-рендерера
    // полилиния добавляется в слой, но на карте не появляется.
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

        const pts: number[][] = routePath();
        l.polyline(pts, { renderer: r, color: '#2ec8d8', weight: 2.5, opacity: 0.95 }).addTo(layerGroup);

        // Подписи портов держим в панели: canvas-слой Windy не поддерживает
        // tooltip на фигурах («This layer type does not support tooltips»).
        for (const port of [route.route.from, route.route.to]) {
            l.circleMarker([port.lat, port.lon], {
                renderer: r,
                radius: 4,
                color: '#0b1f24',
                weight: 1.5,
                fillColor: '#2ec8d8',
                fillOpacity: 1,
            }).addTo(layerGroup);
        }

        fit();
    };

    const buildRoute = async () => {
        const from = fromQuery.trim();
        const to = toQuery.trim();
        if (!from || !to) {
            error = 'Choose both ports first.';
            return;
        }
        loading = true;
        error = null;
        suggestions = [];
        openFor = null;
        try {
            const url = `${API}/ports/route?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
            const res = await fetch(url, { headers: { accept: 'application/json' } });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data && data.error ? data.error : `Service answered ${res.status}`);
            }
            const data2 = data as Route;
            // Один и тот же порт с двух сторон: сервис отвечает 200 и пустой
            // дистанцией. Раньше это превращалось в «0 NM» и пустой файл.
            if (!Number.isFinite(data2.distance_nm) || data2.distance_nm <= 0) {
                route = null;
                clearShapes();
                error = 'Same port on both ends — nothing to route.';
                return;
            }
            route = data2;
            save();
            // Карта рисуется отдельно от результата: сбой отрисовки не должен
            // прятать уже посчитанную дистанцию.
            try {
                draw();
            } catch (drawErr: any) {
                hint = `Route drawn partially: ${drawErr && drawErr.message ? drawErr.message : 'map error'}`;
            }
        } catch (e: any) {
            route = null;
            clearShapes();
            error = e && e.message ? e.message : 'Route failed';
        } finally {
            loading = false;
        }
    };

    onMount(() => {
        load();
    });

    onDestroy(() => {
        clearShapes();
        if (searchTimer) clearTimeout(searchTimer);
    });
</script>

<style lang="less">
    // Плотная панель: один размер у всех контролов (30 px), числа — табличные,
    // акцент только на главном действии. Размеры проверены замером в живом Windy.
    // Панель Windy бывает и светлой (#f8f8f8), и тёмной. Поэтому все нейтральные
    // тона считаем от currentColor, а не от белого: иначе на светлой теме рамки
    // и подложки исчезают.
    @accent: #2ec8d8;
    @line: color-mix(in srgb, currentColor 14%, transparent);
    @stroke: color-mix(in srgb, currentColor 32%, transparent);
    @surface: color-mix(in srgb, currentColor 7%, transparent);
    @surface-hover: color-mix(in srgb, currentColor 15%, transparent);
    @ctrl: 30px;

    .pp {
        display: flex;
        flex-direction: column;
        gap: 7px;
        font-size: 12px;
        line-height: 1.35;
    }

    .pp-form {
        display: flex;
        flex-direction: column;
        gap: 7px;
        position: relative;
    }

    .pp-row {
        display: flex;
        align-items: flex-end;
        gap: 6px;
    }

    .pp-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        flex: 1 1 auto;
        min-width: 0;
    }

    .pp-field--speed {
        flex: 0 0 96px;
    }

    .pp-row--depart {
        align-items: center;
        gap: 6px;
    }

    .pp-label--inline {
        flex: 0 0 auto;
        opacity: 0.75;
    }

    .pp-input--date {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 6px;
    }

    .pp-input--time {
        flex: 0 0 92px;
        min-width: 0;
        padding: 0 6px;
    }

    .pp-input--date,
    .pp-input--time {
        // Иконка календаря наследует тему Windy, иначе на тёмной панели её не видно.
        color-scheme: light dark;

        &::-webkit-calendar-picker-indicator {
            opacity: 0.7;
            cursor: pointer;
        }
    }

    .pp-label {
        font-size: 9.5px;
        line-height: 1;
        text-transform: uppercase;
        letter-spacing: 0.06em;
    }

    .pp-input,
    .pp-swap,
    .pp-btn,
    .pp-select {
        box-sizing: border-box;
        height: @ctrl;
        border: 1px solid @stroke;
        border-radius: 8px;
        background: @surface;
        color: inherit;
        font: inherit;
        transition: background-color 0.12s ease, border-color 0.12s ease;

        &:focus-visible {
            outline: none;
            border-color: @accent;
            box-shadow: 0 0 0 1px fade(@accent, 45%);
        }
    }

    .pp-input {
        width: 100%;
        padding: 0 8px;
        background: color-mix(in srgb, currentColor 6%, transparent);

        &::placeholder {
            opacity: 0.45;
        }

        &:focus {
            outline: none;
            border-color: @accent;
        }
    }

    .pp-input--num {
        padding-right: 24px;
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .pp-speed {
        position: relative;
        display: block;
        flex: 1 1 auto;

        .pp-unit {
            position: absolute;
            right: 8px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 10px;
            pointer-events: none;
        }
    }

    .pp-swap {
        flex: 0 0 auto;
        width: @ctrl;
        padding: 0;
        font-size: 13px;
        line-height: 1;
        cursor: pointer;

        &:hover {
            background: @surface-hover;
        }
    }

    .pp-btn {
        padding: 0 10px;
        font-size: 12px;
        cursor: pointer;
        white-space: nowrap;

        &:hover:not(:disabled) {
            background: @surface-hover;
        }

        &:disabled {
            // Неактивное состояние — то же оформление, только приглушённое:
            // размер кнопки не меняется.
            color: color-mix(in srgb, currentColor 45%, transparent);
            border-color: color-mix(in srgb, currentColor 14%, transparent);
            background: color-mix(in srgb, currentColor 3%, transparent);
            cursor: default;
        }
    }

    .pp-btn--go {
        flex: 1 1 auto;
        border-color: fade(@accent, 55%);
        background: fade(@accent, 16%);
        font-weight: 600;

        &:hover:not(:disabled) {
            background: fade(@accent, 26%);
        }
    }

    .pp-btn--accent {
        border-color: fade(@accent, 55%);
        background: fade(@accent, 16%);
        font-weight: 600;

        &:hover:not(:disabled) {
            background: fade(@accent, 26%);
        }
    }

    .pp-btn--ghost {
        flex: 0 0 auto;
    }

    .pp-select {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 22px 0 8px;
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23aab6bb' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 8px center;

        option {
            color: #111;
        }

        &:hover {
            background-color: @surface-hover;
        }
    }

    .pp-suggest {
        list-style: none;
        margin: 0;
        padding: 3px;
        max-height: 190px;
        overflow-y: auto;
        border: 1px solid @stroke;
        border-radius: 8px;
        background: color-mix(in srgb, currentColor 6%, #1b1f22 94%);
        position: absolute;
        left: 0;
        right: 0;
        top: 47px;
        z-index: 5;

        li button {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 1px;
            width: 100%;
            padding: 4px 6px;
            border: none;
            border-radius: 5px;
            background: none;
            color: inherit;
            font: inherit;
            text-align: left;
            cursor: pointer;

            &:hover {
                background: rgba(255, 255, 255, 0.1);
            }

            small {
                font-size: 10px;
                opacity: 0.6;
            }
        }
    }

    .pp-error {
        display: block;
        font-size: 11px;
        color: #ff8a80;
    }

    .pp-hint,
    .pp-src {
        display: block;
        font-size: 11px;
        line-height: 1.4;
    }

    .pp-src {
        font-size: 10.5px;

        a {
            color: inherit;
            text-decoration: underline;
            text-decoration-color: rgba(46, 200, 216, 0.6);
        }
    }

    .pp-result {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid @line;
    }

    .pp-ports {
        display: flex;
        align-items: baseline;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.25;
    }

    .pp-port {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .pp-arrow {
        flex: 0 0 auto;
        color: @accent;
        font-weight: 400;
    }

    .pp-countries {
        margin-top: -3px;
        font-size: 10.5px;
    }

    .pp-stats {
        display: flex;
        border: 1px solid @line;
        border-radius: 8px;
        overflow: hidden;
        background: color-mix(in srgb, currentColor 5%, transparent);
    }

    .pp-stat {
        flex: 1 1 0;
        min-width: 0;
        padding: 6px 4px 5px;
        text-align: center;

        // Ширины по содержимому: дистанция «370 NM», время «1 d 02 h 42 m»,
        // ETA «26.11.26 02:49Z». При равных долях время обрезалось.
        &:first-child {
            flex: 0.8 1 0;
        }

        &:nth-child(2) {
            flex: 1.15 1 0;
        }

        &:last-child {
            flex: 1.25 1 0;
            padding-left: 2px;
            padding-right: 2px;
        }

        & + & {
            border-left: 1px solid @line;
        }

        b {
            display: block;
            font-size: 12.5px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        small {
            display: block;
            margin-top: 1px;
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    }

    .pp-dim {
        font-size: 10px;
        font-weight: 400;
        opacity: 0.85;
    }

    .pp-actions {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .pp-link {
        font-size: 11px;
        color: @accent;
        text-decoration: none;

        &:hover {
            text-decoration: underline;
        }
    }
</style>
