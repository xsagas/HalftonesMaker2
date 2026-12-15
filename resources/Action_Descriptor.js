{
   fKeyIndex: 0,
   shiftKey: false,
   commandKey: false,
   colorIndex: 0,
   actionItemName: 'HF2',
   expanded: false,
   commands: [
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Duplicar',
         descriptor: {
            _obj: 'duplicate',
            _target: [
               {
                  _ref: 'layer',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            name: '22,5',
            version: 5,
            ID: [
               422
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: ' MOON & STARS'
               }
            ],
            makeVisible: false,
            layerID: [
               64
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: '22,5'
               }
            ],
            makeVisible: false,
            layerID: [
               422
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: ' MOON & STARS'
               }
            ],
            makeVisible: false,
            layerID: [
               64
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Duplicar',
         descriptor: {
            _obj: 'duplicate',
            _target: [
               {
                  _ref: 'layer',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            name: '90',
            version: 5,
            ID: [
               423
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Convertir en objeto inteligente',
         descriptor: {
            _obj: 'newPlacedLayer'
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: '22,5'
               }
            ],
            makeVisible: false,
            layerID: [
               422
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Convertir en objeto inteligente',
         descriptor: {
            _obj: 'newPlacedLayer'
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: '90'
               }
            ],
            makeVisible: false,
            layerID: [
               424
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Editar contenido',
         descriptor: {
            _obj: 'placedLayerEditContents',
            documentID: 64,
            layerID: 424
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Convertir modo',
         descriptor: {
            _obj: 'convertMode',
            to: {
               _class: 'grayscaleMode'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Niveles',
         descriptor: {
            _obj: 'levels',
            presetKind: {
               _enum: 'presetKindType',
               _value: 'presetKindCustom'
            },
            adjustment: [
               {
                  _obj: 'levelsAdjustment',
                  channel: [
                     {
                        _ref: 'channel',
                        _enum: 'channel',
                        _value: 'gray'
                     }
                  ],
                  input: [
                     10,
                     50
                  ],
                  output: [
                     0,
                     200
                  ]
               }
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Convertir modo',
         descriptor: {
            _obj: 'convertMode',
            to: {
               _obj: 'bitmapMode',
               resolution: {
                  _unit: 'densityUnit',
                  _value: 300
               },
               method: {
                  _enum: 'method',
                  _value: 'halftoneScreen'
               },
               frequency: {
                  _unit: 'densityUnit',
                  _value: 35
               },
               angle: {
                  _unit: 'angleUnit',
                  _value: 90
               },
               shape: {
                  _enum: 'shape',
                  _value: 'round'
               }
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Definir',
         descriptor: {
            _obj: 'set',
            _target: [
               {
                  _ref: 'channel',
                  _property: 'selection'
               }
            ],
            to: {
               _enum: 'ordinal',
               _value: 'allEnum'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Copiar',
         descriptor: {
            _obj: 'copyEvent',
            copyHint: 'pixels'
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Cerrar',
         descriptor: {
            _obj: 'close',
            saving: {
               _enum: 'yesNo',
               _value: 'no'
            },
            documentID: 595,
            forceNotify: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Crear',
         descriptor: {
            _obj: 'make',
            new: {
               _class: 'channel'
            },
            at: [
               {
                  _ref: 'channel',
                  _enum: 'channel',
                  _value: 'mask'
               }
            ],
            using: {
               _enum: 'userMaskEnabled',
               _value: 'revealAll'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Añadir',
         descriptor: {
            _obj: 'add',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            to: [
               {
                  _ref: 'channel',
                  _property: 'selection'
               }
            ],
            version: 1,
            maskParameters: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            makeVisible: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Pegar',
         descriptor: {
            _obj: 'paste',
            antiAlias: {
               _enum: 'antiAliasType',
               _value: 'antiAliasNone'
            },
            as: {
               _class: 'pixel'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'channel',
                  _value: 'RGB'
               }
            ],
            makeVisible: false
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: '22,5'
               }
            ],
            makeVisible: false,
            layerID: [
               425
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Editar contenido',
         descriptor: {
            _obj: 'placedLayerEditContents',
            documentID: 64,
            layerID: 425
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Convertir modo',
         descriptor: {
            _obj: 'convertMode',
            to: {
               _class: 'grayscaleMode'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Niveles',
         descriptor: {
            _obj: 'levels',
            presetKind: {
               _enum: 'presetKindType',
               _value: 'presetKindCustom'
            },
            adjustment: [
               {
                  _obj: 'levelsAdjustment',
                  channel: [
                     {
                        _ref: 'channel',
                        _enum: 'channel',
                        _value: 'gray'
                     }
                  ],
                  input: [
                     10,
                     50
                  ],
                  output: [
                     0,
                     200
                  ]
               }
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Convertir modo',
         descriptor: {
            _obj: 'convertMode',
            to: {
               _obj: 'bitmapMode',
               resolution: {
                  _unit: 'densityUnit',
                  _value: 300
               },
               method: {
                  _enum: 'method',
                  _value: 'halftoneScreen'
               },
               frequency: {
                  _unit: 'densityUnit',
                  _value: 35
               },
               angle: {
                  _unit: 'angleUnit',
                  _value: 22.5
               },
               shape: {
                  _enum: 'shape',
                  _value: 'round'
               }
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Definir',
         descriptor: {
            _obj: 'set',
            _target: [
               {
                  _ref: 'channel',
                  _property: 'selection'
               }
            ],
            to: {
               _enum: 'ordinal',
               _value: 'allEnum'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Copiar',
         descriptor: {
            _obj: 'copyEvent',
            copyHint: 'pixels'
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Cerrar',
         descriptor: {
            _obj: 'close',
            saving: {
               _enum: 'yesNo',
               _value: 'no'
            },
            documentID: 619,
            forceNotify: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Crear',
         descriptor: {
            _obj: 'make',
            new: {
               _class: 'channel'
            },
            at: [
               {
                  _ref: 'channel',
                  _enum: 'channel',
                  _value: 'mask'
               }
            ],
            using: {
               _enum: 'userMaskEnabled',
               _value: 'revealSelection'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Añadir',
         descriptor: {
            _obj: 'add',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            to: [
               {
                  _ref: 'channel',
                  _property: 'selection'
               }
            ],
            version: 1,
            maskParameters: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'ordinal',
                  _value: 'targetEnum'
               }
            ],
            makeVisible: true
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Pegar',
         descriptor: {
            _obj: 'paste',
            antiAlias: {
               _enum: 'antiAliasType',
               _value: 'antiAliasNone'
            },
            as: {
               _class: 'pixel'
            }
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'channel',
                  _enum: 'channel',
                  _value: 'RGB'
               }
            ],
            makeVisible: false
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 2,
         commandName: 'Selección',
         descriptor: {
            _obj: 'select',
            _target: [
               {
                  _ref: 'layer',
                  _name: ' MOON & STARS'
               }
            ],
            makeVisible: false,
            layerID: [
               64
            ]
         }
      },
      {
         expanded: false,
         enabled: true,
         showDialogs: false,
         dialogMode: 0,
         commandName: 'Crear',
         descriptor: {
            _obj: 'make',
            _target: [
               {
                  _ref: 'contentLayer'
               }
            ],
            using: {
               _obj: 'contentLayer',
               type: {
                  _obj: 'solidColorLayer',
                  color: {
                     _obj: 'RGBColor',
                     red: 11.000000294297934,
                     green: 9.964980483055115,
                     blue: 9.964980483055115
                  }
               }
            }
         }
      }
   ]
}