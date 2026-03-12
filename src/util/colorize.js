/* eslint-disable require-atomic-updates */

module.exports = {
    toRGBApply(rgb, exposure) {
        Object.keys(rgb).forEach((index) => {
            if (rgb[index] === 0) {
                rgb[index] = 1
            } else if (rgb[index] === 100) {
                rgb[index] = 2
            } else if (rgb[index] > 0) {
                rgb[index] = (rgb[index] / 100) + 1
            } else {
                if (exposure) {
                    rgb[index] = 1 - ((rgb[index] / 100) * -1)
                } else {
                    rgb[index] = (rgb[index] / 100) * -1
                }

            }
        })
        return rgb
    },
    toRGBControl(rgb) {
        Object.keys(rgb).forEach((index) => {
            if (rgb[index] === 1) {
                rgb[index] = 0
            } else if (rgb[index] === 2) {
                rgb[index] = 100
            } else if (rgb[index] > 1) {
                rgb[index] = parseInt(rgb[index].toString().split('.')[1])
            } else {
                rgb[index] = parseInt(rgb[index].toString().split('.')[1]) * -1
            }
        })
        return rgb
    },
    applyColorShading: async function (png, rgb) {
        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {

                var idx = (png.width * y + x) << 2

                var red = png.data[idx] * rgb.r;
                var green = png.data[idx + 1] * rgb.g;
                var blue = png.data[idx + 2] * rgb.b;


                if (blue < 0) { blue = 0; }


                if (green < 0) { green = 0; }


                if (red < 0) { red = 0; }


                png.data[idx] = red;
                png.data[idx + 1] = green;
                png.data[idx + 2] = blue;

            }
        }

        return png
    },
    applyColorTint: async function (png, rgb) {
        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {

                var idx = (png.width * y + x) << 2

                var red = png.data[idx] + (255 - png.data[idx]) * rgb.r;
                var green = png.data[idx + 1] + (255 - png.data[idx + 1]) * rgb.g;
                var blue = png.data[idx + 2] + (255 - png.data[idx] + 2) * rgb.b;


                if (blue > 255) { blue = 255; }


                if (green > 255) { green = 255; }


                if (red > 255) { red = 255; }


                png.data[idx] = red;
                png.data[idx + 1] = green;
                png.data[idx + 2] = blue;

            }
        }

        return png
    },
    applyRGB: async function (png, rgb) {
        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {
                var idx = (png.width * y + x) << 2

                var r = png.data[idx],
                    g = png.data[idx + 1],
                    b = png.data[idx + 2]

                r = Math.floor(rgb.r * r)
                g = Math.floor(rgb.g * g)
                b = Math.floor(rgb.b * b)

                r = r < 0 ? 0 : r > 255 ? 255 : r
                g = g < 0 ? 0 : g > 255 ? 255 : g
                b = b < 0 ? 0 : b > 255 ? 255 : b

                png.data[idx] = r
                png.data[idx + 1] = g
                png.data[idx + 2] = b

                png.data[idx + 3] = png.data[idx + 3]
            }
        }

        return png
    },
    applyContrast: async function (png, threshold) {

        var contrastLevel = Math.pow((100.0 + threshold) / 100.0, 2)

        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {
                var idx = (png.width * y + x) << 2


                var blue = ((((png.data[idx] / 255.0) - 0.5) *
                    contrastLevel) + 0.5) * 255.0;


                var green = ((((png.data[idx + 1] / 255.0) - 0.5) *
                    contrastLevel) + 0.5) * 255.0;


                var red = ((((png.data[idx + 2] / 255.0) - 0.5) *
                    contrastLevel) + 0.5) * 255.0;


                if (blue > 255) { blue = 255; }
                else if (blue < 0) { blue = 0; }


                if (green > 255) { green = 255; }
                else if (green < 0) { green = 0; }


                if (red > 255) { red = 255; }
                else if (red < 0) { red = 0; }


                png.data[idx] = blue;
                png.data[idx + 1] = green;
                png.data[idx + 2] = red;
            }
        }

        return png
    },
    applySepia: async function (png, preset) {


        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {
                var idx = (png.width * y + x) << 2

                var r = png.data[idx],
                    g = png.data[idx + 1],
                    b = png.data[idx + 2]

                let af = 1

                if (preset === 'default') {
                    r = Math.floor(0.393 * r + 0.769 * g + 0.189 * b)
                    g = Math.floor(0.349 * r + 0.686 * g + 0.168 * b)
                    b = Math.floor(0.272 * r + 0.534 * g + 0.131 * b)
                    af = 1
                } else if (preset === 'dark-1') {
                    r = Math.floor(0.393 * r + 0.769 * g + 0.189 * b * 0.1)
                    g = Math.floor(0.349 * r + 0.686 * g + 0.168 * b * 0.1)
                    b = Math.floor(0.272 * r + 0.534 * g + 0.131 * b * 0.1)
                    af = 1
                } else if (preset === 'dark-2') {
                    r = Math.floor(0.343 * r + 0.719 * g + 0.139 * b * 1)
                    g = Math.floor(0.299 * r + 0.636 * g + 0.118 * b * 1)
                    b = Math.floor(0.222 * r + 0.484 * g + 0.081 * b * 1)
                    af = 1
                } else if (preset === 'light-1') {
                    r = Math.floor(0.393 * r + 0.769 * g + 0.189 * b * 1.5)
                    g = Math.floor(0.349 * r + 0.686 * g + 0.168 * b * 1.5)
                    b = Math.floor(0.272 * r + 0.534 * g + 0.131 * b * 1.5)
                    af = 1
                } else if (preset === 'light-2') {
                    r = Math.floor(0.443 * r + 0.819 * g + 0.239 * b * 0.1)
                    g = Math.floor(0.399 * r + 0.736 * g + 0.218 * b * 0.1)
                    b = Math.floor(0.322 * r + 0.584 * g + 0.181 * b * 0.1)
                    af = 1
                }

                r = r < 0 ? 0 : r > 255 ? 255 : r
                g = g < 0 ? 0 : g > 255 ? 255 : g
                b = b < 0 ? 0 : b > 255 ? 255 : b

                png.data[idx] = r
                png.data[idx + 1] = g
                png.data[idx + 2] = b

                png.data[idx + 3] = png.data[idx + 3] * af
            }
        }










        /** NEW SEPHIA */





        /** NEW GRAY SCALE */












        return png
    },
    applyGrayscale: async function (png, preset) {


        for (var y = 0; y < png.height; y++) {
            for (var x = 0; x < png.width; x++) {
                var idx = (png.width * y + x) << 2

                var r = png.data[idx],
                    g = png.data[idx + 1],
                    b = png.data[idx + 2]

                let af = 1
                let value

                if (preset === 'default') {
                    value = Math.floor((r + g + b) / 3)
                    af = 1
                } else if (preset === 'dark-1') {
                    value = Math.floor((r + g + b) / 3.2)
                    af = 1
                } else if (preset === 'dark-2') {
                    value = Math.floor((r + g + b) / 3.35)
                    af = 1
                } else if (preset === 'light-1') {
                    value = Math.floor((r + g + b) / 3)
                    af = 0.93
                } else if (preset === 'light-2') {
                    value = Math.floor((r + g + b) / 3)
                    af = 0.85
                }

                png.data[idx] = value
                png.data[idx + 1] = value
                png.data[idx + 2] = value

                png.data[idx + 3] = png.data[idx + 3] * af
            }
        }

        return png
    },
}
