#include "fontData.jsx"
#include "knifeData.jsx"
#include "utils.jsx"

//Script 

var formFactorSelectionWindow = new Window("dialog", "Select Form Factor");


// ============================================================
// SETTINGS
// ============================================================

var ROW_LABEL_WIDTH = 65;
var CELL_WIDTH = 120;
var CELL_HEIGHT = 42;

var HEADER_HEIGHT = 28;
var BUTTON_WIDTH = 110;
var BUTTON_HEIGHT = 28;


// ============================================================
// HELPERS
// ============================================================

// ExtendScript-compatible replacement for Array.indexOf()
function arrayContains(array, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i] === value) {
            return true;
        }
    }

    return false;
}


// Find a form factor by length + position type
function findFormFactorKey(length, positionType) {

    for (var key in knifeData) {

        var data = knifeData[key];

        if (
            data.length === length &&
            data.positionType === positionType
        ) {
            return key;
        }
    }

    return null;
}


// Get a nice label for a button.
//
// Normally we just display the length, because the
// column already tells us the position type.
//
// Special cases such as "91 mm - Fish Front"
// can use a more descriptive label.
function getButtonLabel(formFactorKey) {

    var data = knifeData[formFactorKey];

    if (data.positionType === "Special") {

        // Remove the length prefix from the key.
        // "91 mm - Fish Front" -> "Fish Front"

        var separator = formFactorKey.indexOf(" - ");

        if (separator !== -1) {
            return formFactorKey.substring(separator + 3);
        }

        return formFactorKey;
    }

    return data.length + " mm";
}


// ============================================================
// BUILD LISTS OF COLUMNS AND ROWS
// ============================================================

var positionTypes = [];
var lengths = [];

for (var key in knifeData) {

    var data = knifeData[key];

    if (!arrayContains(positionTypes, data.positionType)) {
        positionTypes.push(data.positionType);
    }

    if (!arrayContains(lengths, data.length)) {
        lengths.push(data.length);
    }
}


// Sort lengths largest -> smallest
lengths.sort(function (a, b) {
    return b - a;
});


// ============================================================
// MAIN CONTAINER
// ============================================================

var grid = formFactorSelectionWindow.add(
    "group",
    undefined,
    undefined
);

grid.orientation = "column";
grid.alignChildren = "left";
grid.spacing = 0;


// ============================================================
// HEADER ROW
// ============================================================

var headerRow = grid.add(
    "group",
    undefined,
    undefined
);

headerRow.orientation = "row";
headerRow.spacing = 0;


// Empty corner above row labels
var corner = headerRow.add(
    "statictext",
    undefined,
    ""
);

corner.preferredSize = [
    ROW_LABEL_WIDTH,
    HEADER_HEIGHT
];


// Column headings
for (var c = 0; c < positionTypes.length; c++) {

    var heading = headerRow.add(
        "statictext",
        undefined,
        positionTypes[c]
    );

    heading.alignment = "center";

    heading.preferredSize = [
        CELL_WIDTH,
        HEADER_HEIGHT
    ];
}


// ============================================================
// DATA ROWS
// ============================================================

for (var r = 0; r < lengths.length; r++) {

    var length = lengths[r];

    var row = grid.add(
        "group",
        undefined,
        undefined
    );

    row.orientation = "row";
    row.spacing = 0;


    // --------------------------------------------------------
    // ROW LABEL
    // --------------------------------------------------------

    var lengthLabel = row.add(
        "statictext",
        undefined,
        length + " mm"
    );

    lengthLabel.alignment = "right";

    lengthLabel.preferredSize = [
        ROW_LABEL_WIDTH - 8,
        CELL_HEIGHT
    ];


    // --------------------------------------------------------
    // CELLS
    // --------------------------------------------------------

    for (var c = 0; c < positionTypes.length; c++) {

        var positionType = positionTypes[c];

        var cell = row.add(
            "group",
            undefined,
            undefined
        );

        cell.orientation = "column";
        cell.alignment = "center";
        cell.alignChildren = "center";

        cell.preferredSize = [
            CELL_WIDTH,
            CELL_HEIGHT
        ];


        // ----------------------------------------------------
        // Find matching form factor
        // ----------------------------------------------------

        var formFactorKey =
            findFormFactorKey(length, positionType);


        // ----------------------------------------------------
        // Empty cell
        // ----------------------------------------------------

        if (formFactorKey === null) {

            // Nothing is added to the cell.
            // The fixed cell size keeps the grid aligned.

        }


        // ----------------------------------------------------
        // Form factor button
        // ----------------------------------------------------

        else {

            var buttonLabel =
                getButtonLabel(formFactorKey);

            var button = cell.add(
                "button",
                undefined,
                buttonLabel
            );

            button.preferredSize = [
                BUTTON_WIDTH,
                BUTTON_HEIGHT
            ];


            // Preserve the formFactorKey for this button
            (function (formFactorKey) {

                button.onClick = function () {

                    var formFactor =
                        knifeData[formFactorKey];

                    var textInputWindow =
                        makeTextInputWindow(formFactor);

                    formFactorSelectionWindow.hide();

                    textInputWindow.show();
                };

            })(formFactorKey);
        }
    }
}


// ============================================================
// WINDOW BUTTONS / LAYOUT
// ============================================================

formFactorSelectionWindow.orientation = "column";
formFactorSelectionWindow.alignChildren = "center";

formFactorSelectionWindow.spacing = 8;
formFactorSelectionWindow.margins = 15;


// ============================================================
// SHOW
// ============================================================

formFactorSelectionWindow.show();

function makeTextInputWindow(formFactor) {
    const textInputWindow = new Window("dialog", "Enter Handle Text");

    var data = createInitialData(formFactor.jigRows, formFactor.jigColumns, formFactor.preset);

    var inputPanel = textInputWindow.add("panel", undefined, "Enter Data");

    for (var i = 0; i < data.length; i++) {
        var rowGroup = inputPanel.add("group");
        rowGroup.orientation = "row";
        for (var j = 0; j < data[i].length; j++) {
            (function (i, j) {
                var knifeData = rowGroup.add("panel", undefined, "");
                knifeData.orientation = "row";

                var textGroup = knifeData.add("group");
                textGroup.orientation = "column";
                textGroup.add("statictext", undefined, "Text:");
                var text = textGroup.add("edittext", [0, 0, 150, 20], data[i][j].text);
                text.onChange = function () {
                    data[i][j].text = text.text;
                };

                var fontGroup = knifeData.add("group");
                fontGroup.orientation = "column";
                fontGroup.add("statictext", undefined, "Font:");
                var font = fontGroup.add("dropdownlist", undefined, keys(fontData));
                font.selection = data[i][j].font;
                font.onChange = function () {
                    data[i][j].font = font.selection.text;
                };

                var colorGroup = knifeData.add("group");
                colorGroup.orientation = "column";
                colorGroup.add("statictext", undefined, "Text Colour:");
                var color = colorGroup.add("dropdownlist", undefined, ["White", "Grey", "Black"]);
                color.selection = data[i][j].color;
                color.onChange = function () {
                    data[i][j].color = color.selection.text;
                };

                var primerGroup = knifeData.add("group");
                primerGroup.orientation = "column";
                primerGroup.add("statictext", undefined, "Primer:");
                var primer = primerGroup.add("checkbox", undefined);
                primer.value = data[i][j].primer;
                primer.onClick = function () {
                    data[i][j].primer = primer.value;
                };

            })(i, j);
        }
    }

    var nav = inputPanel.add("group");
    var generateButton = nav.add("button", undefined, "Generate");
    generateButton.onClick = function () {
        generateDocument(data, formFactor);
        textInputWindow.close();
    };

    return textInputWindow;
}

function generateDocument(textData, formFactor) {

    // Preset
    var preset = new DocumentPreset()
    preset.units = RulerUnits.Millimeters // Illustrator still uses points internally
    preset.width = mmToPoints(210)
    preset.height = mmToPoints(148)

    // Create
    var document = app.documents.addDocument("Print", preset)

    // Artboard
    var artboard = document.artboards[0]
    artboard.artboardRect = [0, 0, document.width, -document.height] // Top-Left is (0, 0), Bottom-Right is (width, -height)

    // View
    var view = document.views[0];
    view.zoom = 1.3194352817; // Fit artboard in view (100% zoom)
    view.centerPoint = [document.width / 2, -document.height / 2] // Center the view on the document

    // Colors
    var whiteSpot = createSpotColor("RDG_WHITE", [25, 25, 25, 25])
    var primerSpot = createSpotColor("RDG_PRIMER", [50, 0, 100, 10])
    var guideSpot = createSpotColor("PerfCutContour", [70, 0, 0, 25])
    var grey = createCMYKColor(52.29, 42.66, 40.87, 6.26)
    var black = createCMYKColor(74.97, 67.92, 67.05, 90.15)

    const colorMap = {
        "White": whiteSpot,
        "Grey": grey,
        "Black": black,
    }

    // Linear Algebra - TODO replace this with simpler LERP
    var textCoefficients = calculateCoefficients(formFactor, formFactor.coordinates.text)
    var outlineCoefficients = calculateCoefficients(formFactor, formFactor.coordinates.outline)
    if ("crest" in formFactor.coordinates) {
        var crestCoefficients = calculateCoefficients(formFactor, formFactor.coordinates.crest)
    }
    if ("fish" in formFactor.coordinates) {
        var fishCoefficients = calculateCoefficients(formFactor, formFactor.coordinates.fish)
    }

    // Load Crest File
    var crestFile = new File("C:\\Users\\Roland\\Documents\\print_room_jigs\\assets\\Victorinox_Logo.ai")
    var fishFile = new File("C:\\Users\\Roland\\Documents\\print_room_jigs\\assets\\Fisherman_Fish.ai")

    var baseCrest = null
    var baseFish = null

    if (crestFile.exists && "crest" in formFactor.coordinates) {
        baseCrest = document.placedItems.add()
        baseCrest.file = crestFile
    }

    if (fishFile.exists && "fish" in formFactor.coordinates) {
        baseFish = document.placedItems.add()
        baseFish.file = fishFile
    }

    // Text
    for (i = 0; i < textData.length; i++) {
        for (j = 0; j < textData[i].length; j++) {
            if (textData[i][j].text === "") continue;
            var textFrame = document.textFrames.add()

            var fontName = textData[i][j].font
            var font = app.textFonts.getByName(fontData[fontName].fullName)
            textFrame.textRange.characterAttributes.textFont = font


            textFrame.contents = textData[i][j].text
            if (formFactor.inverted === true) textFrame.rotate(180)
            setTextToFontSize(textFrame, fontName)
            constrainTextWidth(textFrame)
            textFrame.position = getPosition(i, j, textCoefficients)
            positionTextCenter(textFrame)
            yNudge(textFrame, fontName)

            textFrame.textRange.characterAttributes.fillColor = colorMap[textData[i][j].color]

            if (textData[i][j].primer === true) {
                var primerText = textFrame.duplicate()
                primerText.textRange.characterAttributes.fillColor = primerSpot
                textFrame.zOrder(ZOrderMethod.BRINGTOFRONT)
            }

            horizontalGuide(getPosition(i, j, textCoefficients), getPosition(i, j, outlineCoefficients), formFactor.length)
            createOutline(getPosition(i, j, outlineCoefficients), formFactor.length, formFactor.leftRadius, formFactor.rightRadius)

            if (baseCrest && crestCoefficients) {
                var crest = baseCrest.duplicate()

                crest.width = crest.width * formFactor.crestScale
                crest.height = crest.height * formFactor.crestScale

                var pos = getPosition(i, j, crestCoefficients)

                crest.position = [
                    pos[0],
                    pos[1] + crest.height / 2
                ]

                crest.embed()
            }
            
            if (baseFish && fishCoefficients) {
                var fish = baseFish.duplicate()
                var pos = getPosition(i, j, fishCoefficients)

                fish.position = [
                    pos[0],
                    pos[1] + fish.height / 2
                ]

                fish.embed()
            }
        }
    }

    if (baseCrest) {
        baseCrest.remove()
    }
    if (baseFish) {
        baseFish.remove()
    }

    app.activeDocument.selection = null
    
    // Functions

    function createSpotColor(name, colorValues) {
        var newSpot = document.spots.add()
        newSpot.name = name
        newSpot.colorType = ColorModel.SPOT

        newSpot.color = new CMYKColor()
        newSpot.color.cyan = colorValues[0]
        newSpot.color.magenta = colorValues[1]
        newSpot.color.yellow = colorValues[2]
        newSpot.color.black = colorValues[3]

        var newSpotColor = new SpotColor()
        newSpotColor.spot = newSpot

        return newSpotColor
    }


    function setTextToFontSize(textFrame, fontName) {
        const aspectRatio = textFrame.width / textFrame.height
        textFrame.height = mmToPoints(formFactor.fontSize) * fontData[fontName].sizeFactor
        textFrame.width = textFrame.height * aspectRatio
    }

    function getPosition(i, j, coefficients) {
        const x = coefficients.x.row * (i + 1) + coefficients.x.column * (j + 1) + coefficients.x.constant
        const y = coefficients.y.row * (i + 1) + coefficients.y.column * (j + 1) + coefficients.y.constant
        return [mmToPoints(x), -mmToPoints(y)]
    }

    function positionTextCenter(textFrame) {
        textFrame.position = [
            textFrame.position[0] - textFrame.width / 2,
            textFrame.position[1] + textFrame.height / 2
        ]
    }

    function constrainTextWidth(textFrame) {
        const aspectRatio = textFrame.width / textFrame.height

        if (textFrame.width > mmToPoints(formFactor.maxTextWidth)) {
            textFrame.width = mmToPoints(formFactor.maxTextWidth)
            textFrame.height = textFrame.width / aspectRatio
        }
    }

    function horizontalGuide(textPoint, guidePoint, length) {
        const x = guidePoint[0]
        const y = textPoint[1]
        const startPoint = [x, y]
        const endPoint = [startPoint[0] + mmToPoints(length), y]
        const line = document.pathItems.add()
        line.setEntirePath([startPoint, endPoint])

        line.stroked = true
        line.strokeWidth = 0.5
        line.strokeColor = guideSpot

        line.zOrder(ZOrderMethod.SENDTOBACK)
    }

    function createOutline(point, length, radiusLeft, radiusRight) {
        posX = point[0];
        posY = point[1];
        length = mmToPoints(length);
        radiusLeft = mmToPoints(radiusLeft);
        radiusRight = mmToPoints(radiusRight);

        const leftCenter = posX + radiusLeft;
        const rightCenter = posX + length - radiusRight;
        const leftArc = createSemiCircle(leftCenter, posY, radiusLeft, "left");
        const rightArc = createSemiCircle(rightCenter, posY, radiusRight, "right");

        var outline = activeDocument.pathItems.add();
        outline.stroked = true;
        outline.filled = false;
        outline.strokeWidth = 0.5;
        outline.strokeColor = guideSpot;

        outline.setEntirePath(leftArc.concat(rightArc, [[posX + radiusLeft, posY - radiusLeft]]));

    }

    function yNudge(textFrame, fontName) {
        const nudgeValue = textFrame.height * (fontData[fontName]["y-nudge"] || 0);
        if (formFactor.inverted === true) {
            textFrame.translate(0, nudgeValue);
        }
        else {
            textFrame.translate(0, -nudgeValue);
        }
    }
}

