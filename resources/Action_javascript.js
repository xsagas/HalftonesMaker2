async function hF2() {
    let commands = [
        // Duplicar capa actual
        {
            "ID": [
                422
            ],
            "_obj": "duplicate",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "layer",
                    "_value": "targetEnum"
                }
            ],
            "name": "22,5",
            "version": 5
        },
        // Selección capa “ MOON & STARS”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": " MOON & STARS",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                64
            ],
            "makeVisible": false
        },
        // Selección capa “22,5”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": "22,5",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                422
            ],
            "makeVisible": false
        },
        // Selección capa “ MOON & STARS”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": " MOON & STARS",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                64
            ],
            "makeVisible": false
        },
        // Duplicar capa actual
        {
            "ID": [
                423
            ],
            "_obj": "duplicate",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "layer",
                    "_value": "targetEnum"
                }
            ],
            "name": "90",
            "version": 5
        },
        // Convertir en objeto inteligente
        {
            "_obj": "newPlacedLayer"
        },
        // Selección capa “22,5”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": "22,5",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                422
            ],
            "makeVisible": false
        },
        // Convertir en objeto inteligente
        {
            "_obj": "newPlacedLayer"
        },
        // Selección capa “90”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": "90",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                424
            ],
            "makeVisible": false
        },
        // Editar contenido
        {
            "_obj": "placedLayerEditContents",
            "documentID": 64,
            "layerID": 424
        },
        // Convertir modo
        {
            "_obj": "convertMode",
            "to": {
                "_class": "grayscaleMode"
            }
        },
        // Niveles
        {
            "_obj": "levels",
            "adjustment": [
                {
                    "_obj": "levelsAdjustment",
                    "channel": {
                        "_enum": "channel",
                        "_ref": "channel",
                        "_value": "gray"
                    },
                    "input": [
                        10,
                        50
                    ],
                    "output": [
                        0,
                        200
                    ]
                }
            ],
            "presetKind": {
                "_enum": "presetKindType",
                "_value": "presetKindCustom"
            }
        },
        // Convertir modo
        {
            "_obj": "convertMode",
            "to": {
                "_obj": "bitmapMode",
                "angle": {
                    "_unit": "angleUnit",
                    "_value": 90.0
                },
                "frequency": {
                    "_unit": "densityUnit",
                    "_value": 35.0
                },
                "method": {
                    "_enum": "method",
                    "_value": "halftoneScreen"
                },
                "resolution": {
                    "_unit": "densityUnit",
                    "_value": 300.0
                },
                "shape": {
                    "_enum": "shape",
                    "_value": "round"
                }
            }
        },
        // Definir Selección
        {
            "_obj": "set",
            "_target": [
                {
                    "_property": "selection",
                    "_ref": "channel"
                }
            ],
            "to": {
                "_enum": "ordinal",
                "_value": "allEnum"
            }
        },
        // Copiar
        {
            "_obj": "copyEvent",
            "copyHint": "pixels"
        },
        // Cerrar
        {
            "_obj": "close",
            "documentID": 595,
            "forceNotify": true,
            "saving": {
                "_enum": "yesNo",
                "_value": "no"
            }
        },
        // Crear
        {
            "_obj": "make",
            "at": {
                "_enum": "channel",
                "_ref": "channel",
                "_value": "mask"
            },
            "new": {
                "_class": "channel"
            },
            "using": {
                "_enum": "userMaskEnabled",
                "_value": "revealAll"
            }
        },
        // Añadir canal actual
        {
            "_obj": "add",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "channel",
                    "_value": "targetEnum"
                }
            ],
            "maskParameters": true,
            "to": {
                "_property": "selection",
                "_ref": "channel"
            },
            "version": 1
        },
        // Selección canal actual
        {
            "_obj": "select",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "channel",
                    "_value": "targetEnum"
                }
            ],
            "makeVisible": true
        },
        // Pegar
        {
            "_obj": "paste",
            "antiAlias": {
                "_enum": "antiAliasType",
                "_value": "antiAliasNone"
            },
            "as": {
                "_class": "pixel"
            }
        },
        // Selección canal RGB
        {
            "_obj": "select",
            "_target": [
                {
                    "_enum": "channel",
                    "_ref": "channel",
                    "_value": "RGB"
                }
            ],
            "makeVisible": false
        },
        // Selección capa “22,5”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": "22,5",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                425
            ],
            "makeVisible": false
        },
        // Editar contenido
        {
            "_obj": "placedLayerEditContents",
            "documentID": 64,
            "layerID": 425
        },
        // Convertir modo
        {
            "_obj": "convertMode",
            "to": {
                "_class": "grayscaleMode"
            }
        },
        // Niveles
        {
            "_obj": "levels",
            "adjustment": [
                {
                    "_obj": "levelsAdjustment",
                    "channel": {
                        "_enum": "channel",
                        "_ref": "channel",
                        "_value": "gray"
                    },
                    "input": [
                        10,
                        50
                    ],
                    "output": [
                        0,
                        200
                    ]
                }
            ],
            "presetKind": {
                "_enum": "presetKindType",
                "_value": "presetKindCustom"
            }
        },
        // Convertir modo
        {
            "_obj": "convertMode",
            "to": {
                "_obj": "bitmapMode",
                "angle": {
                    "_unit": "angleUnit",
                    "_value": 22.5
                },
                "frequency": {
                    "_unit": "densityUnit",
                    "_value": 35.0
                },
                "method": {
                    "_enum": "method",
                    "_value": "halftoneScreen"
                },
                "resolution": {
                    "_unit": "densityUnit",
                    "_value": 300.0
                },
                "shape": {
                    "_enum": "shape",
                    "_value": "round"
                }
            }
        },
        // Definir Selección
        {
            "_obj": "set",
            "_target": [
                {
                    "_property": "selection",
                    "_ref": "channel"
                }
            ],
            "to": {
                "_enum": "ordinal",
                "_value": "allEnum"
            }
        },
        // Copiar
        {
            "_obj": "copyEvent",
            "copyHint": "pixels"
        },
        // Cerrar
        {
            "_obj": "close",
            "documentID": 619,
            "forceNotify": true,
            "saving": {
                "_enum": "yesNo",
                "_value": "no"
            }
        },
        // Crear
        {
            "_obj": "make",
            "at": {
                "_enum": "channel",
                "_ref": "channel",
                "_value": "mask"
            },
            "new": {
                "_class": "channel"
            },
            "using": {
                "_enum": "userMaskEnabled",
                "_value": "revealSelection"
            }
        },
        // Añadir canal actual
        {
            "_obj": "add",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "channel",
                    "_value": "targetEnum"
                }
            ],
            "maskParameters": true,
            "to": {
                "_property": "selection",
                "_ref": "channel"
            },
            "version": 1
        },
        // Selección canal actual
        {
            "_obj": "select",
            "_target": [
                {
                    "_enum": "ordinal",
                    "_ref": "channel",
                    "_value": "targetEnum"
                }
            ],
            "makeVisible": true
        },
        // Pegar
        {
            "_obj": "paste",
            "antiAlias": {
                "_enum": "antiAliasType",
                "_value": "antiAliasNone"
            },
            "as": {
                "_class": "pixel"
            }
        },
        // Selección canal RGB
        {
            "_obj": "select",
            "_target": [
                {
                    "_enum": "channel",
                    "_ref": "channel",
                    "_value": "RGB"
                }
            ],
            "makeVisible": false
        },
        // Selección capa “ MOON & STARS”
        {
            "_obj": "select",
            "_target": [
                {
                    "_name": " MOON & STARS",
                    "_ref": "layer"
                }
            ],
            "layerID": [
                64
            ],
            "makeVisible": false
        },
        // Crear rellenar capa
        {
            "_obj": "make",
            "_target": [
                {
                    "_ref": "contentLayer"
                }
            ],
            "using": {
                "_obj": "contentLayer",
                "type": {
                    "_obj": "solidColorLayer",
                    "color": {
                        "_obj": "RGBColor",
                        "blue": 9.964980483055115,
                        "grain": 9.964980483055115,
                        "red": 11.000000294297934
                    }
                }
            }
        }
    ];
    return await require("photoshop").action.batchPlay(commands, {});
}

console.log(
    await require("photoshop").core.executeAsModal(hF2, {"commandName": "Action Commands"})
);
