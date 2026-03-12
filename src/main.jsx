require('./util/reactShim')

const React = require('react')
const ReactDOM = require('react-dom')

const App = require('./App')
const PanelController = require('./controllers/PanelController')

const picPanelPanel = new PanelController(App)

module.exports = {
    panels: {
        picPanel: picPanelPanel,
    },
}
