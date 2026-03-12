/* eslint-disable require-atomic-updates */
const React = require('react')
require('./App.css')

const {
    Button,
    Divider,
    Spacer,
    Alert,
} = require('@fabricio.farias/uibox-xd')

const {
    ImageFill,
    Rectangle,
    Polygon,
    Ellipse,
    Path,
    Text,
    Line,
    BooleanGroup,
    Group,
    RepeatGrid,
    SymbolInstance,
} = window.require('scenegraph')
const { editDocument } = window.require('application')
const application = window.require('application')

const fs = window.require('uxp').storage.localFileSystem
const PNG = require('pngjs').PNG

const { Storage } = require('@fabricio.farias/pulse-lib')

const formats = require('uxp').storage.formats

const _colorize = require('./util/colorize')
const FilterAmount = require('./components/FilterAmount')

require('./Reset.css')

class App extends React.Component {
    constructor(props) {
        super(props)


        this.timer = null
        this.state = {
            initialized: false,
            originalBytes: null,
            sessionBytes: null,
            sessionCurrentBytes: null,
            sessionFilter: null,
            disableAllControls: false,
            currentEdited: false,
            selectedElement: null,
            needConversion: false,
            // Guards against stray zero-value slider events observed in the Windows build.
            working: false,
            awaiting: false,
            applying: false,
            applied: false,
            autoApply: false,
            filter_grayscale_preset: 'none',
            filter_contrast_preset: 'none',
            filter_sepia_preset: 'none',
            filter_r_preset: 'none',
            filter_g_preset: 'none',
            filter_b_preset: 'none',
            filter_rShading_preset: 'none',
            filter_gShading_preset: 'none',
            filter_bShading_preset: 'none',
            filter_rTint_preset: 'none',
            filter_gTint_preset: 'none',
            filter_bTint_preset: 'none',
            filter_exposure_preset: 'none',
            base64: null
        }

        this.panel = React.createRef()
        this.documentStateChanged = this.documentStateChanged.bind(this)
    }

    componentDidMount() {

        this.setState({
            initialized: true,
        })
    }

    documentStateChanged(selection) {

        let originalBytes = this.state.originalBytes
        let sessionBytes = this.state.sessionBytes
        let sessionCurrentBytes = this.state.sessionCurrentBytes
        let sessionFilter = this.state.sessionFilter

        let working = this.state.working
        let disableAllControls = false
        let currentEdited = this.state.currentEdited
        let toEdit = false
        let applying = this.state.applying
        let applied = this.state.applied
        let autoApply = this.state.autoApply

        let needConversion = this.state.needConversion
        let selectedElement
        let filter_grayscale_preset = this.state.filter_grayscale_preset
        let filter_contrast_preset = this.state.filter_contrast_preset
        let filter_sepia_preset = this.state.filter_sepia_preset
        let filter_r_preset = this.state.filter_r_preset
        let filter_g_preset = this.state.filter_g_preset
        let filter_b_preset = this.state.filter_b_preset
        let filter_rShading_preset = this.state.filter_rShading_preset
        let filter_gShading_preset = this.state.filter_gShading_preset
        let filter_bShading_preset = this.state.filter_bShading_preset
        let filter_rTint_preset = this.state.filter_rTint_preset
        let filter_gTint_preset = this.state.filter_gTint_preset
        let filter_bTint_preset = this.state.filter_bTint_preset
        let filter_exposure_preset = this.state.filter_exposure_preset
        let base64 = this.state.base64

        if (
            selection.items.length === 1 &&
            (selection.items[0].fill && selection.items[0].fill instanceof ImageFill ||
                selection.items[0] instanceof Rectangle ||
                selection.items[0] instanceof Polygon ||
                selection.items[0] instanceof Path ||
                selection.items[0] instanceof Ellipse ||
                selection.items[0] instanceof SymbolInstance ||
                selection.items[0] instanceof Group ||
                selection.items[0] instanceof Text ||
                selection.items[0] instanceof Line ||
                selection.items[0] instanceof BooleanGroup ||
                selection.items[0] instanceof RepeatGrid)
        ) {

            if (selection.items[0].fill instanceof ImageFill) {
                needConversion = false
            } else {
                needConversion = true
            }


            if (this.state.selectedElement && this.state.selectedElement.guid === selection.items[0].guid) {



                selectedElement = selection.items[0]

            } else {


                originalBytes = null
                sessionBytes = null
                sessionCurrentBytes = null
                sessionFilter = null

                selectedElement = selection.items[0]

                currentEdited = false
                toEdit = true
            }

        } else {


            originalBytes = null
            sessionBytes = null
            sessionCurrentBytes = null
            sessionFilter = null

            selectedElement = null

            base64 = null

            currentEdited = false
            toEdit = false

        }

        if (applying === true || !selectedElement || (this.state.notifications && this.state.notifications.length > 0)) {
            disableAllControls = true
        }

        if (applying === false && this.state.awaiting === false) {
            working = false
        }

        if (currentEdited === false) {
            filter_grayscale_preset = 'none'
            filter_contrast_preset = 'none'
            filter_sepia_preset = 'none'
            filter_r_preset = 'none'
            filter_g_preset = 'none'
            filter_b_preset = 'none'
            filter_rShading_preset = 'none'
            filter_gShading_preset = 'none'
            filter_bShading_preset = 'none'
            filter_rTint_preset = 'none'
            filter_gTint_preset = 'none'
            filter_bTint_preset = 'none'
            filter_exposure_preset = 'none'
        }


        this.setState({
            working,
            originalBytes,
            sessionBytes,
            sessionCurrentBytes,
            sessionFilter,
            disableAllControls,
            selectedElement,
            needConversion,
            currentEdited,
            filter_grayscale_preset,
            filter_contrast_preset,
            filter_sepia_preset,
            filter_r_preset,
            filter_g_preset,
            filter_b_preset,
            filter_rShading_preset,
            filter_gShading_preset,
            filter_bShading_preset,
            filter_rTint_preset,
            filter_gTint_preset,
            filter_bTint_preset,
            filter_exposure_preset,
            base64,
        }, () => {
            if (toEdit === true) {
                this.onEditImage(selection)
            }
        })
    }

    /**
     * A simple time counter
     * @param {int} time milliseconds
     */
    async awaiter(time) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve()
            }, time);
        })
    }

    async onEditImage(selection, filter, preset) {

        return new Promise(async (resolve) => {


            const _this = this
            this.timer = setTimeout(() => {
                let id = Date.now().toString()
                _this.setState({
                    disableAllControls: true,
                    notifications: [{ id: id, severity: 'error', text: 'Error: the operation has timed out. Report us about this issue and reload the PicPanel plugin.' }]
                }, () => {
                    resolve()
                })
            }, 10000);

            let originalBytes = this.state.originalBytes
            let sessionBytes = this.state.sessionBytes
            let sessionCurrentBytes = this.state.sessionCurrentBytes
            let sessionFilter = this.state.sessionFilter

            let filter_grayscale_preset = this.state.filter_grayscale_preset
            let filter_contrast_preset = this.state.filter_contrast_preset
            let filter_sepia_preset = this.state.filter_sepia_preset
            let filter_r_preset = this.state.filter_r_preset
            let filter_g_preset = this.state.filter_g_preset
            let filter_b_preset = this.state.filter_b_preset
            let filter_rShading_preset = this.state.filter_rShading_preset
            let filter_gShading_preset = this.state.filter_gShading_preset
            let filter_bShading_preset = this.state.filter_bShading_preset
            let filter_rTint_preset = this.state.filter_rTint_preset
            let filter_gTint_preset = this.state.filter_gTint_preset
            let filter_bTint_preset = this.state.filter_bTint_preset
            let filter_exposure_preset = this.state.filter_exposure_preset

            let arrayBuffer
            let b64
            let view

            let renditions
            let renditionEntry
            let fileByteArray

            let sessFilter

            if (!originalBytes) {
                await fs
                    .getTemporaryFolder()
                    .then(function (fd) {
                        return fd.createFile('temp.png', { overwrite: true })
                    })
                    .then(function (entry) {
                        renditionEntry = entry
                        renditions = [
                            {
                                node: selection.items[0],
                                outputFile: entry,
                                type: application.RenditionType.PNG,
                                scale: 1,
                            },
                        ]
                    })
                    .catch(function (error) {
                        console.error(
                            'Could not create a temporary image file.',
                            error
                        )
                        throw new Error(error)
                    })
                await application
                    .createRenditions(renditions)
                    .then(() => {
                        return renditionEntry.read({ format: formats.binary })
                    })
                    .then((file) => {
                        fileByteArray = new Uint8Array(file)
                    })
                    .catch((error) => {
                        console.error(
                            'Could not create image renditions.',
                            error
                        )
                        throw new Error(error)
                    })
                const bytes = new Uint8Array(fileByteArray)
                originalBytes = new Buffer(bytes)
                sessionBytes = originalBytes
            }

            if (filter && filter !== '') {


                let resetSession = false
                let rgb

                if (
                    filter === 'r' ||
                    filter === 'g' ||
                    filter === 'b'
                ) {
                    rgb = {
                        r: filter_r_preset === 'none' ? 0 : filter_r_preset,
                        g: filter_g_preset === 'none' ? 0 : filter_g_preset,
                        b: filter_b_preset === 'none' ? 0 : filter_b_preset,
                    }
                    if (rgb.r === 0 && rgb.g === 0 && rgb.b === 0) {
                        resetSession = true
                    }
                    sessFilter = 'rgb'
                } else {
                    filter_r_preset = 'none'
                    filter_g_preset = 'none'
                    filter_b_preset = 'none'
                }

                if (
                    filter === 'rShading' ||
                    filter === 'gShading' ||
                    filter === 'bShading'
                ) {
                    rgb = {
                        r: filter_rShading_preset === 'none' ? 0 : parseFloat(1 - (filter_rShading_preset / 100)),
                        g: filter_gShading_preset === 'none' ? 0 : parseFloat(1 - (filter_gShading_preset / 100)),
                        b: filter_bShading_preset === 'none' ? 0 : parseFloat(1 - (filter_bShading_preset / 100)),
                    }
                    if (rgb.r === 0 && rgb.g === 0 && rgb.b === 0) {
                        resetSession = true
                    }
                    sessFilter = 'colorShading'
                } else {
                    filter_rShading_preset = 'none'
                    filter_gShading_preset = 'none'
                    filter_bShading_preset = 'none'
                }

                if (
                    filter === 'rTint' ||
                    filter === 'gTint' ||
                    filter === 'bTint'
                ) {
                    rgb = {
                        r: filter_rTint_preset === 'none' ? 0 : parseFloat(filter_rTint_preset / 100),
                        g: filter_gTint_preset === 'none' ? 0 : parseFloat(filter_gTint_preset / 100),
                        b: filter_bTint_preset === 'none' ? 0 : parseFloat(filter_bTint_preset / 100),
                    }
                    if (rgb.r === 0 && rgb.g === 0 && rgb.b === 0) {
                        resetSession = true
                    }
                    sessFilter = 'colorTint'
                } else {
                    filter_rTint_preset = 'none'
                    filter_gTint_preset = 'none'
                    filter_bTint_preset = 'none'
                }

                if (filter === 'exposure') {
                    rgb = {
                        r: filter_exposure_preset === 'none' ? 0 : filter_exposure_preset,
                        g: filter_exposure_preset === 'none' ? 0 : filter_exposure_preset,
                        b: filter_exposure_preset === 'none' ? 0 : filter_exposure_preset,
                    }
                    if (rgb.r === 0 && rgb.g === 0 && rgb.b === 0) {
                        resetSession = true
                    }
                    sessFilter = 'exposure'
                } else {
                    filter_exposure_preset = 'none'
                }

                if (filter === 'sepia') {
                    if (preset === 0) {
                        resetSession = true
                    }
                    sessFilter = 'sepia'
                } else {
                    filter_sepia_preset = 'none'
                }

                if (filter === 'contrast') {
                    if (preset === 0) {
                        resetSession = true
                    }
                    sessFilter = 'contrast'
                } else {
                    filter_contrast_preset = 'none'
                }

                if (filter === 'grayscale') {
                    if (preset === 0) {
                        resetSession = true
                    }
                    sessFilter = 'grayscale'
                } else {
                    filter_grayscale_preset = 'none'
                }



                if (sessFilter !== sessionFilter) {
                    if (sessionFilter) {
                        sessionBytes = sessionCurrentBytes
                    }
                    sessionFilter = sessFilter
                }



                var png = PNG.sync.read(sessionBytes, {
                    filterType: -1,
                })


                if (resetSession === false) {


                    if (sessFilter === 'rgb') {

                        png = await _colorize.applyRGB(png, _colorize.toRGBApply(rgb))
                    } else if (sessFilter === 'colorShading') {
                        png = await _colorize.applyColorShading(png, rgb)
                    } else if (sessFilter === 'colorTint') {
                        png = await _colorize.applyColorTint(png, rgb)
                    } else if (sessFilter === 'exposure') {
                        png = await _colorize.applyRGB(
                            png,
                            _colorize.toRGBApply(rgb, true)
                        )
                    } else if (sessFilter === 'contrast') {
                        png = await _colorize.applyContrast(png, preset)
                    } else if (sessFilter === 'sepia') {
                        let sepiaType
                        if (preset === 1) {
                            sepiaType = 'dark-2'
                        } else if (preset === 2) {
                            sepiaType = 'dark-1'
                        } else if (preset === 3) {
                            sepiaType = 'light-2'
                        } else if (preset === 4) {
                            sepiaType = 'light-1'
                        }
                        png = await _colorize.applySepia(png, sepiaType)
                    } else if (sessFilter === 'grayscale') {
                        let grayscaleType
                        if (preset === 1) {
                            grayscaleType = 'dark-2'
                        } else if (preset === 2) {
                            grayscaleType = 'dark-1'
                        } else if (preset === 3) {
                            grayscaleType = 'light-1'
                        } else if (preset === 4) {
                            grayscaleType = 'light-2'
                        }
                        png = await _colorize.applyGrayscale(png, grayscaleType)
                    }

                } else {
                }



                var buffer = PNG.sync.write(png)
                sessionCurrentBytes = buffer


                arrayBuffer = new ArrayBuffer(buffer.length)
                view = new Uint8Array(arrayBuffer)
                for (var i = 0; i < buffer.length; ++i) {
                    view[i] = buffer[i]
                }

            } else {
                view = fileByteArray
            }


            await Storage
                .arrayBufferToBase64(view)
                .then((base64) => {
                    b64 = base64
                })
                .catch((error) => {
                    console.error(
                        'Could not convert image bytes to base64.',
                        error
                    )
                    throw new Error(error)
                })



            if (renditionEntry) {
                renditionEntry.delete()
            }


            clearTimeout(this.timer);

            this.setState({
                originalBytes: originalBytes,
                sessionBytes: sessionBytes,
                sessionCurrentBytes: sessionCurrentBytes,
                sessionFilter: sessionFilter,
                filter_grayscale_preset,
                filter_contrast_preset,
                filter_sepia_preset,
                filter_r_preset,
                filter_g_preset,
                filter_b_preset,
                filter_rShading_preset,
                filter_gShading_preset,
                filter_bShading_preset,
                filter_rTint_preset,
                filter_gTint_preset,
                filter_bTint_preset,
                filter_exposure_preset,
                base64: b64,
                currentEdited: (filter && filter === 'original') ? false : this.state.currentEdited
            }, () => {
                resolve()
            });
        })
    }




    async onReset() {

        if (this.state.currentEdited === true) {
            this.setState({
                awaiting: false,
                applying: true,
            }, async () => {
                if (this.state.awaiting === false && this.state.applying === true) {

                    let token = Date.now()
                    await editDocument({ editLabel: "PicPanel: Reset image", mergeId: token }, async (selection) => {

                        let arrayBuffer
                        let b64
                        let view

                        var png = PNG.sync.read(this.state.originalBytes, {
                            filterType: -1,
                        })

                        var buffer = PNG.sync.write(png)
                        arrayBuffer = new ArrayBuffer(buffer.length)
                        view = new Uint8Array(arrayBuffer)
                        for (var i = 0; i < buffer.length; ++i) {
                            view[i] = buffer[i]
                        }

                        await Storage
                            .arrayBufferToBase64(view)
                            .then((base64) => {
                                b64 = base64
                            })
                            .catch((error) => {
                                console.error(
                                    'Could not convert reset image bytes to base64.',
                                    error
                                )
                                throw new Error(error)
                            })

                        if (this.state.applied === true) {

                            const imageFill = new ImageFill(`data:image/png;base64,${b64}`)
                            selection.items[0].fill = imageFill

                        }

                        this.setState({
                            originalBytes: null,
                            sessionBytes: null,
                            sessionCurrentBytes: null,
                            sessionFilter: null,
                            base64: b64,
                            currentEdited: false,
                            applying: false,
                            applied: false,
                        });


                    })

                }

            })
        }

    }


    async onApply() {

        if (this.state.applying === false) {
            this.setState({
                awaiting: false,
                applying: true,
            }, async () => {
                if (this.state.awaiting === false) {

                    let token = Date.now()
                    await editDocument({ editLabel: "PicPanel: Applying filter", mergeId: token }, async (selection) => {


                        if (this.state.needConversion === true && this.state.selectedElement) {

                            let newElemX = this.state.selectedElement.localBounds.x
                            let newElemY = this.state.selectedElement.localBounds.y
                            let newElemWidth = this.state.selectedElement.globalDrawBounds.width
                            let newElemHeight = this.state.selectedElement.globalDrawBounds.height

                            const newElement = new Rectangle();
                            newElement.name = `${this.state.selectedElement.name} copy`;
                            newElement.x = newElemX;
                            newElement.y = newElemY;
                            newElement.width = newElemWidth;
                            newElement.height = newElemHeight;

                            selection.insertionParent.addChild(newElement);
                            newElement.moveInParentCoordinates(newElemX, newElemY);

                            this.state.selectedElement.locked = true
                            this.state.selectedElement.visible = false

                            selection.items = [newElement]

                        }


                        const imageFill = new ImageFill(`data:image/png;base64,${this.state.base64}`)
                        selection.items[0].fill = imageFill

                        this.setState({
                            applying: false,
                            applied: true
                        });

                    })

                }
            })
        }

    }

    async awaitSlideEnd(filter, preset) {

        return new Promise((resolve) => {

            this.setState({
                awaiting: true,
            }, async () => {

                await this.awaiter(500)

                if (preset === this.state[`filter_${filter}_preset`]) {
                    resolve()
                } else {
                    await this.awaitSlideEnd(filter, this.state[`filter_${filter}_preset`])
                    resolve()
                }

            })

        })

    }

    async onApplyFilter(filter, preset, src) {
        if (this.state.applying === false && this.state.working === false) {
            if (preset !== 0 || (preset === 0 && src === 'text') || this.state.awaiting === true) {
                let state = this.state
                state[`filter_${filter}_preset`] = preset
                this.setState(state, async () => {
                    if (this.state.awaiting === false) {


                        let token = Date.now()
                        await editDocument({ editLabel: "PicPanel: Applying filter", mergeId: token }, async (selection) => {

                            await this.awaitSlideEnd(filter, preset)

                            await this.doApplyFilter(selection, filter, preset);

                            if (this.state.autoApply === true) {

                                const imageFill = new ImageFill(`data:image/png;base64,${this.state.base64}`)
                                selection.items[0].fill = imageFill

                                this.setState({
                                    applied: true
                                });

                            }

                        })

                    } else {
                    }
                })
            }
        }
    }

    async doApplyFilter(selection, filter, preset) {

        return new Promise((resolve) => {

            this.setState({
                awaiting: true,
            }, async () => {
                await this.awaiter(500)
                if (preset === this.state[`filter_${filter}_preset`]) {
                    this.setState({
                        awaiting: false,
                        applying: true,
                        working: true,
                    }, async () => {
                        if (this.state.awaiting === false && this.state.applying === true) {
                            await this.onEditImage(selection, filter, preset);
                            this.setState({
                                currentEdited: this.state.currentEdited === false ? true : this.state.currentEdited,
                                applying: false
                            }, () => {
                                resolve()
                            });
                        }
                    })
                } else {
                    await this.doApplyFilter(selection, filter, this.state[`filter_${filter}_preset`])
                    resolve()
                }
            });


        })

    }

    onAutoApply() {
        if (this.state.disableAllControls === false) {
            this.setState({
                autoApply: !this.state.autoApply
            });
        }
    }

    onAlertClose(id) {
        let notifications = this.state.notifications.filter((item) => item.id !== id)
        this.setState({
            notifications,
        })
    }

    render() {

        let notifications
        if (this.state.notifications && this.state.notifications.length > 0) {
            let notificationsItems = this.state.notifications.map((item, i) => {
                return (
                    <Alert
                        key={item.id}
                        width="100%"
                        height="auto"
                        severity={item.severity}
                        onClick={this.onAlertClose.bind(this, item.id)}
                    >
                        {item.text}
                    </Alert>
                )
            })
            notifications = (
                <div
                    className="ub-box ub-full-h ub-v-box ub-p-7"
                    style={{
                        position: 'fixed',
                        left: '0px',
                        right: '0px',
                        bottom: '0px',
                        height: 'auto',
                    }}
                >
                    {notificationsItems}
                </div>
            )
        }

        let previewImg = '../../images/preview-img.png'
        if (this.state.base64) {
            previewImg = `data:image/png;base64,${this.state.base64}`
        }

        let loading
        if (this.state.applying === true) {
            loading = <div
                className="ub-box ub-full ub-align-h-c-c"
                style={{
                    position: 'absolute',
                    top: '0px',
                    left: '0px',
                }}
            >
                <div style={{
                    height: 'auto',
                    width: 'auto',
                    backgroundColor: 'white',
                    border: '1px solid #E3E3E3',
                    opacity: 1
                }}>
                    <img
                        src="../../images/loading-blue.gif"
                        style={{
                            maxHeight: '30px'
                        }}
                    />
                </div>
            </div>
        }

        if (!this.state.initialized) {
            return <div
                className="ub-box ub-full ub-align-h-t-c"
                style={{
                    position: 'absolute',
                    top: '0px',
                    left: '0px',
                }}
            >
                <div style={{
                    height: 'auto',
                    width: 'auto',
                    backgroundColor: 'white',
                    border: '1px solid #E3E3E3',
                    marginTop: '30px',
                    opacity: 1
                }}>
                    <img
                        src="../../images/loading-blue.gif"
                        style={{
                            maxHeight: '30px'
                        }}
                    />
                </div>
            </div>
        }

        return (
            <div className="ub-box ub-align-v-t-l panel">
                <Spacer direction="v" size="10px" />
                <div
                    className="ub-box ub-full-h ub-align-h-c-c"
                    style={{
                        position: 'relative',
                        width: '100%',
                        height: '150px',
                    }}
                >
                    <img
                        src={previewImg}
                        style={{
                            width: 'auto',
                            height: '100%',
                            maxHeight: '150px',
                        }}
                    />
                    {loading}
                </div>
                <Spacer direction="v" size="10px" />
                <Divider />
                <div
                    className="ub-flex-1 ub-full-h"
                    style={{
                        overflowX: 'hidden',
                        overflowY: 'auto'
                    }}
                >
                    <Spacer direction="v" size="15px" />
                    <h6>Balance</h6>
                    <FilterAmount
                        label="R"
                        filter="r"
                        min={-100}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_r_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="G"
                        filter="g"
                        min={-100}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_g_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="B"
                        filter="b"
                        min={-100}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_b_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="20px" />
                    <h6>Shading</h6>
                    <FilterAmount
                        label="R"
                        filter="rShading"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_rShading_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="G"
                        filter="gShading"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_gShading_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="B"
                        filter="bShading"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_bShading_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="20px" />
                    <h6>Tint</h6>
                    <FilterAmount
                        label="R"
                        filter="rTint"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_rTint_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="G"
                        filter="gTint"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_gTint_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <FilterAmount
                        label="B"
                        filter="bTint"
                        min={0}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_bTint_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="20px" />
                    <FilterAmount
                        label="Exposure"
                        filter="exposure"
                        min={-100}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_exposure_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="20px" />
                    <FilterAmount
                        label="Contrast"
                        filter="contrast"
                        min={-100}
                        max={100}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_contrast_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="20px" />
                    <Divider />
                    <Spacer direction="v" size="20px" />
                    <h4>Filters</h4>
                    <Spacer direction="v" size="10px" />
                    <FilterAmount
                        label="Grayscale"
                        filter="grayscale"
                        min={0}
                        max={4}
                        step={1}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_grayscale_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                    <Spacer direction="v" size="10px" />
                    <FilterAmount
                        label="Sepia"
                        filter="sepia"
                        min={0}
                        max={4}
                        step={1}
                        disabled={this.state.disableAllControls}
                        preset={this.state.filter_sepia_preset}
                        onApplyFilter={this.onApplyFilter.bind(this)}
                    />
                </div>
                <div
                    className="ub-box ub-full-h ub-align-v-c-c"
                    style={{
                        height: '50px',
                    }}
                >
                    <Divider />
                    <Spacer direction="v" size="8px" />
                    <div className="ub-box ub-full-h ub-align-h-c-c">
                        <div className="reset" draggable="false">
                            <img className="hover" src="../../images/icon-reset-hover.png" />
                            <img className="default" src="../../images/icon-reset.png" />
                            <img
                                className="lente"
                                src="../../images/lente.png"
                                title="Reset to original"
                                draggable="false"
                                onClick={this.onReset.bind(this)}
                            />
                        </div>
                        <div className="auto-apply" draggable="false">
                            <img className="hover" src={this.state.disableAllControls === false ? "../../images/icon-auto-apply-hover.png" : "../../images/icon-auto-apply-disabled.png"} />
                            <img className="default" src={this.state.disableAllControls === false ? this.state.autoApply === true ? '../../images/icon-auto-apply-hover.png' : '../../images/icon-auto-apply.png' : '../../images/icon-auto-apply-disabled.png'} />
                            <img
                                className="lente"
                                src="../../images/lente.png"
                                title="Auto apply"
                                draggable="false"
                                onClick={this.onAutoApply.bind(this)}
                            />
                        </div>
                        <Spacer flex="1" />
                        <Button
                            variant="cta"
                            label="Apply"
                            disabled={this.state.disableAllControls === true || this.state.autoApply === true}
                            onClick={this.onApply.bind(this)}
                        />
                    </div>
                </div>
                {notifications}
            </div>
        )
    }
}

module.exports = App
