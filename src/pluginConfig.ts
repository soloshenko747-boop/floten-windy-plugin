import type { ExternalPluginConfig } from '@windy/interfaces';

const config: ExternalPluginConfig = {
    name: 'windy-plugin-floten-port2port',
    version: '0.6.1',
    icon: '⚓',
    title: 'Port to port',
    description:
        'Sea route between two ports along official shipping lanes: distance, waypoints, ETA for your speed, and download to GPX, RTZ for ECDIS, Furuno, JRC or KML. Distances from Eurostat SeaRoute. Data by floten.app',
    author: 'floten.app',
    repository: 'https://github.com/soloshenko747-boop/floten-windy-plugin',
    desktopUI: 'rhpane',
    mobileUI: 'fullscreen',
    routerPath: '/floten-port2port',
    private: false,
};

export default config;
