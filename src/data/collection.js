const museum = 'https://duomo.firenze.it/en'
const sketchfab = 'https://sketchfab.com/3d-models/'

export const collection = [
  {
    id: 'baptistery', title: 'Baptistery of Saint John', shortTitle: 'The Baptistery',
    kind: 'Architecture', era: 'Medieval Florence', location: 'Piazza San Giovanni',
    overview: 'Eight sides face the square. Follow the repeated arches and alternating bands of stone around this Romanesque baptistery.',
    history: 'The present building was consecrated in 1059. Baptism tied an individual ceremony to the civic life of Florence.',
    reference: museum + '/39/baptistry', referenceTitle: 'The Baptistery of San Giovanni',
    modelTitle: 'Battistero Firenze', author: 'LABO', authorUrl: 'https://sketchfab.com/antoniocavotta',
    license: 'CC BY 4.0', source: sketchfab + 'battistero-firenze-94446b18d09743c4af2d5e4fccba5c90',
    view: [1, 0.31, -1.4],
    spots: [
      { id: 'roof', title: 'Eight-sided roof', text: 'Follow a seam down from the roof peak. Each roof panel meets a different face of the octagonal building.', keywords: ['roof','octagon','sides','shape','geometry'], point: [0.2716, 0.6785, -0.2517], normal: [0.3363, 0.74, -0.5825] },
      { id: 'stone', title: 'Patterned stone', text: 'Look across the upper arcade. Pale panels alternate with dark bands, so you can follow the same rhythm around each corner.', keywords: ['stone','marble','color','colour','pattern','material','arcade'], point: [0.199, -0.1105, -0.6511], normal: [0.5, 0, -0.866] },
      { id: 'door', title: 'The threshold', text: 'Find the dark rectangular doorway at ground level. Compare its scale with the arches above it as you imagine entering from the square.', keywords: ['door','ritual','enter','threshold','entrance'], point: [0.3326, -0.776, -0.5739], normal: [0.5, 0, -0.866] },
    ],
  },
  {
    id: 'cathedral', title: 'Santa Maria del Fiore', shortTitle: 'Florence Cathedral',
    kind: 'Architecture', era: 'Gothic to Renaissance', location: 'Piazza del Duomo',
    overview: 'A long nave meets a cluster of rounded chapels beneath Brunelleschi’s dome. Turn the model to see how those volumes fit together.',
    history: 'Brunelleschi’s dome rose between 1420 and 1436. Its eight curved sides carry the eye up from the crossing to the lantern.',
    reference: museum + '/40/dome', referenceTitle: 'Brunelleschi’s Dome',
    modelTitle: 'Cattedrale Firenze.dae', author: 'pdmttt', authorUrl: 'https://sketchfab.com/pdmttt',
    license: 'CC BY 4.0', source: sketchfab + 'cattedrale-firenzedae-de8adb7e071d4ebe8731673caf4f3c1e',
    view: [-1.18, 0.58, -1.45],
    spots: [
      { id: 'dome', title: 'The dome ribs', text: 'Follow one pale rib from the base of the red dome towards the lantern. The ribs make its eight-sided shape visible from across the square.', keywords: ['dome','rib','lantern','cupola','roof','structure'], point: [0.1089, 0.2182, -0.1214], normal: [-0.6238, 0.4708, -0.6238] },
      { id: 'facade', title: 'The west façade', text: 'At the end of the nave, the patterned front rises above the main doors. Rotate to a head-on view to see how the entrances align.', keywords: ['facade','façade','front','door','entrance','marble'], point: [-0.9338, -0.4315, 0.0267], normal: [-1, 0, 0] },
      { id: 'nave', title: 'Along the nave', text: 'Trace the long roof towards the dome. From the side you can see where the straight body of the church opens into the crossing.', keywords: ['nave','side','plan','crossing','length','skyline'], point: [-0.437, -0.1339, -0.0353], normal: [0, 0.9223, -0.3865] },
    ],
  },
  {
    id: 'opera', title: 'Opera del Duomo study', shortTitle: 'Opera sculpture',
    kind: 'Sculpture', era: 'Museum collection', location: 'Florence',
    overview: 'An open mouth and a lifted face emerge from a compact sculpted form. Turning it reveals the depth that disappears in a frontal view.',
    history: 'The Opera del Duomo Museum brings together works made for the cathedral complex. The model publisher supplies a title but gives no sitter, sculptor or date.',
    reference: museum + '/discover/opera-duomo-museum/artworks', referenceTitle: 'Works in the Opera Duomo Museum',
    modelTitle: 'Opera Del Duomo Firenze', author: 'archeologya', authorUrl: 'https://sketchfab.com/archeologya',
    license: 'CC BY 4.0', source: sketchfab + 'opera-del-duomo-firenze-de462b18c26f4227b3e6e3b38e8d6140',
    view: [-0.62, 0.22, 1.3],
    spots: [
      { id: 'mouth', title: 'The open mouth', text: 'Look into the dark opening below the nose. Turn towards the profile and watch its depth change the expression.', keywords: ['mouth','expression','face','open'], point: [-0.048, 0.37, 0.553], normal: [-0.111, 0.7916, 0.6009] },
      { id: 'hood', title: 'Edge of the hood', text: 'A curved edge frames the forehead. Follow it around the head to see how it stands clear of the face.', keywords: ['hood','head','curve','forehead'], point: [-0.2641, 0.853, 0.0414], normal: [-0.2935, -0.0771, 0.9529] },
      { id: 'base', title: 'The lower edge', text: 'Below the chin, the form widens to a straight base. Compare that edge with the curving outline of the head.', keywords: ['base','edge','support','lower'], point: [0.1022, -0.8368, 0.6623], normal: [-0.0596, 0.4487, 0.8917] },
    ],
  },
  {
    id: 'brunelleschi', title: 'Brunelleschi’s burial mask', shortTitle: 'Burial mask',
    kind: 'Sculpture', era: 'Renaissance Florence', location: 'Florence',
    overview: 'The architect of the cathedral dome appears here at the scale of a face. The digitised scene also includes part of the mount and display around it.',
    history: 'The Opera Duomo Museum displays Brunelleschi’s death mask in its Gallery of the Dome, alongside models and tools associated with the building.',
    reference: museum + '/discover/opera-duomo-museum/the-halls/galleria-della-cupola', referenceTitle: 'Gallery of the Dome',
    modelTitle: 'Burial Mask of Filippo Brunelleschi', author: 'Jonathan Young', authorUrl: 'https://sketchfab.com/sketchdoc',
    license: 'CC BY-NC-SA 4.0', source: sketchfab + 'burial-mask-of-filippo-brunelleschi-73602eda7beb40f9a37c463cf0de8937',
    view: [0.32, 0.25, 1.6],
    spots: [
      { id: 'brow', title: 'Brow and cheek', text: 'Rotate the head slightly. Watch how the brow casts the eye socket into shadow and how the cheek catches the light.', keywords: ['brow','eye','cheek','face','portrait'], point: [-0.1024, 0.5943, 0.2172], normal: [0.6032, 0.6734, 0.4273] },
      { id: 'neck', title: 'The neckline', text: 'Follow the outline below the jaw. The short section of neck gives the face a different silhouette from each side.', keywords: ['neck','jaw','silhouette','profile'], point: [0.0055, 0.2582, 0.1683], normal: [0.4918, 0.2788, 0.8248] },
      { id: 'mount', title: 'The display mount', text: 'Look below the portrait. The captured stand and parts of the surrounding display help distinguish the exhibit from the edges of the scan.', keywords: ['mount','scan','stand','display','capture'], point: [0.506, -0.2221, 0.499], normal: [-0.0279, -0.0563, 0.998] },
    ],
  },
]

export const findExhibit = (id) => collection.find(item => item.id === id)
export const findSpot = (exhibit, id) => exhibit.spots.find(spot => spot.id === id) || exhibit.spots[0]
export const modelPath = (id) => './models/' + id + '.glb'
export const posterPath = (id) => './images/' + id + '.webp'
export const exhibitLink = (id, spot) => '#/exhibit/' + id + (spot ? '/' + spot : '')
export const licenseLink = (item) => item.license.includes('NC')
  ? 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
  : 'https://creativecommons.org/licenses/by/4.0/'
