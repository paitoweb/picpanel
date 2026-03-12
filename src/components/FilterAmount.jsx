const PropTypes = require('prop-types')
const React = require('react')

const { Spacer, Textinput } = require('@fabricio.farias/uibox-xd')

class FilterAmount extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            value: 0,
            last: 0,
        }

        this.onReturn = (e) => {
            const { value } = e.target
            if (value !== this.state.last) {
                this.setState({
                    value: this.state.last,
                })
            }
        }

        this.onTextValueChange = (e) => {
            const { value } = e.target
            this.setState(
                {
                    value: value,
                }
            )
        }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.preset && prevProps.preset !== this.props.preset) {
            let value = 0
            if (this.props.preset && this.props.preset === 'none') {
                value = 0
            } else if (this.props.preset) {
                value = parseInt(this.props.preset.toString().substr(this.props.preset.length - 1))
            }
            this.setState({
                value,
            })
        }
    }

    onValueChange(src, e) {
        const { value } = e.target
        if (
            value !== '' &&
            value !== '-'
        ) {
            let nValue = parseInt(value)
            if (nValue && nValue > this.props.max) {
                nValue = this.props.max
            } else if (nValue && nValue < this.props.min) {
                nValue = this.props.min
            }
            this.setState(
                {
                    value: nValue,
                    last: nValue,
                },
                () => {
                    this.props.onApplyFilter(this.props.filter, nValue, src)
                }
            )
        }
    }

    render() {
        return (
            <div className="ub-box ub-full-h ub-align-v-t-l ub-p-t-0">
                <div className="ub-box ub-full-h ub-align-h-c-c ub-fc-gray-600 ub-m-b-0">
                    <div className="ub-full-h ub-fs-75 ub-fc-gray-600 ub-fw-400">{this.props.label}</div>
                    <Spacer flex="1" />
                    <Textinput
                        type="text"
                        quiet={true}
                        width="25px"
                        disabled={this.props.disabled}
                        value={this.state.value}
                        onChange={this.onTextValueChange}
                        onEnter={this.onValueChange.bind(this, 'text')}
                        onBlur={this.onReturn}
                    />
                </div>
                <input
                    type="range"
                    style={{ width: '100%', minWidth: '70px', margin: '0px' }}
                    min={this.props.min}
                    max={this.props.max}
                    step={this.props.step}
                    disabled={this.props.disabled}
                    value={this.state.value}
                    onChange={this.onValueChange.bind(this, 'range')}
                />
            </div>
        )
    }
}
FilterAmount.propTypes = {
    min: PropTypes.number,
    max: PropTypes.number,
    step: PropTypes.number,
}

FilterAmount.defaultProps = {
    min: 0,
    max: 100,
    step: null,
}

module.exports = FilterAmount
