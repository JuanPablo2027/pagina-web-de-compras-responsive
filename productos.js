/* =========================================================
   CATÁLOGO FRESCANIA — lo usan la tienda (index.html) y el panel
   de administración (admin.html).
   Edita aquí nombres, precios y presentaciones.
   Fuente: listas de precios Frescania 2024.
   Para prender/apagar productos usa admin.html
   (guarda en disponibilidad.json).
   ========================================================= */
const CATEGORIES = [
  { id:"micro", name:"Microgreens", short:"Microgreens", color:"#7DB23A", dark:"#4E8A24", bg:"#EAF4DA", cover:"img/micro-08.jpg",
    desc:"Brotes tiernos de sabor intenso para dar color y frescura a tus platos.", unit:"g", sizes:["50 g","100 g"], amounts:[50,100] },
  { id:"flores", name:"Flores comestibles", short:"Flores", color:"#E0467C", dark:"#B42A5C", bg:"#FCE7EF", cover:"img/flor-11.jpg",
    desc:"Flores orgánicas para decorar postres, cócteles y platos de autor.", unit:"u", sizes:["25 unidades","40 unidades"], amounts:[25,40] },
  { id:"baby", name:"Baby leaves", short:"Baby leaves", color:"#F39A1E", dark:"#C26F07", bg:"#FFF0D6", cover:"img/baby-01.jpg",
    desc:"Hojas jóvenes y aromáticas para ensaladas gourmet y emplatados.", unit:"g", sizes:["50 g","100 g"], amounts:[50,100] },
];

// [nombre, variedad/descripción, precio talla 1, precio talla 2, etiqueta opcional]
const RAW = {
  micro: [
    ["Micro Acedera Verde","Cítrica · verde pálido",13200,25000],
    ["Micro Acedera Roja","Cítrica · vena roja",13200,25000],
    ["Micro Arveja-Guisante","Sugar Baby",9500,18000],
    ["Micro Berros","Corn Salad",11000,18000],
    ["Micro Brócoli","Calabrese",9500,18000],
    ["Micro Cebolla","Junca Gold",15000,25000],
    ["Micro Cilantro","Pati Morado",9500,18000],
    ["Micro Girasol","Black Forest",9500,18000],
    ["Micro Kale","Premier",9500,18000],
    ["Micro Kohlrabi","Nabo",9500,18000],
    ["Micro Mizuna Verde","Asiática verde",10000,21500],
    ["Micro Mizuna Roja","Asiática roja",10000,21500],
    ["Micro Mostaza","Picante",9500,18000],
    ["Micro Nasturtium (Capuchina)","Leguminosa",9500,18000],
    ["Micro Pac Choi","Acelga asiática verde",9500,18000],
    ["Micro Rábano","Crimson verde",9500,18000],
    ["Micro Rábano Morado","Sango morado",10000,19500],
    ["Micro Remolacha","Acelga asiática",9500,18000],
    ["Micro Repollo Morado","Red Acre",9500,18000],
    ["Micro Rúgula","Rocket silvestre",9500,18000],
    ["Micro Trébol Morado Silvestre","Oxalis morado cítrico",9500,18000],
    ["Micro Turnip Morado","Nabo",9500,18000],
    ["Micro Tatsoi","Asiático",9500,18000],
    ["Micro Mix Asiático","Micro mizuna verde, mizuna roja, tatsoi y pac choi",11000,20000,"mix"],
    ["Micro Mix Suave","Micro kale, turnip, brócoli y remolacha",11000,20000,"mix"],
    ["Micro Mix Picante","Micro rábano verde, rábano morado, mostaza roja y rúgula",11000,20000,"mix"],
    ["Micro Mix con Pétalos","Variedad de micro germinados con pétalos de flores comestibles",11500,21000,"mix"],
  ],
  flores: [ // precios: 25 unidades, 40 unidades
    ["Nasturtium (Capuchina)","Naranja, amarilla y roja",8200,14500],
    ["Estrella de Agapanto","Agapanto azul, ligeramente picante",8200,14500],
    ["Viola Silvestre","Flor de viola aromática",8200,14500],
    ["Moritas de Carretón","Flor de trébol rojo, cítrica",8200,14500],
    ["Centaurea","Blanca con rosado, rosada pálida y morada · pequeñas",8200,14500],
    ["Penthax","Rosado pálido · pequeñas",9000,15000],
    ["Boca de Dragón","Tamaño mediano · amarillo, rojo y rosado",8200,14500],
    ["Reseda","Flor pequeña · fucsia y blanco",8200,14500],
    ["Pichón","Rojo · pequeño",8200,14500],
    ["Dianthus Surtidos","Pequeños · rosa, blanco, fucsia y rojo",8200,14500],
    ["Mini Pensamientos Surtidos","Colores surtidos",8200,14500],
    ["Flores Comestibles Surtidas","Pensamientos, dianthus, boca de dragón, penthax, agapanto y nasturtium",8500,14500,"mix"],
    ["Flores Surtidas Especial","Variedad de flores comestibles en un color específico (indícalo en las notas)",9000,16000,"mix"],
    ["Flores de Saúco","Blancas en racimo",8000,14000],
    ["Flor de Buganvilla Pergamino","Fucsia",8200,14500],
    ["Flor Marigold Mini Bicolor","Amarilla y naranja · aromática pequeña",9500,18500],
    ["Flor de Zulia","Pequeña y dulce · lavanda y rosada",8200,14500],
  ],
  baby: [
    ["Baby Acedera Vena Roja","Baby leaf sorrel red veined",12500,23000,"imp"],
    ["Baby Nasturtium (Capuchina)","Baby leaf",9500,17000],
    ["Baby Acedera Verde","Sorrel cítrica",12500,23000],
    ["Baby Rúgula","Rocket",11000,21500],
    ["Baby Mizuna Verde","Mostaza japonesa mizuna",11000,21500],
    ["Baby Mizuna Roja","Mostaza japonesa mizuna",11000,21500],
    ["Baby Pac Choi","Acelga asiática tierna",11000,21500],
    ["Baby Amaranto","Red Passion",12000,23000,"imp"],
    ["Baby Leaf Mix","Hojas tiernas: mizunas, pac choi, acederas, mostaza roja, kale rizado, repollo morado, amaranto, brócoli, acelga, espinaca, rúgula, tatsoi y pétalos de flores comestibles",10000,16500,"mix"],
    ["Medium Leaf Mix","Hojas medianas: mizunas, pac choi, acederas, mostaza roja, kale rizado, repollo morado, amaranto y brócoli",9500,15000,"mix"],
    ["Huacatay Peruano","Aromática fuerte",9500,20000],
    ["Tallitos de Siempre Viva (Verdebella)","Silvestre suave",9500,18000],
    ["Baby Cilantro Magnum (Cimarrón)","Cilantro",4200,8200],
  ],
};
const IMG_PREFIX = { micro:"micro", flores:"flor", baby:"baby" };

const PRODUCTS = [];
for (const cat of CATEGORIES) {
  RAW[cat.id].forEach((r, i) => {
    const n = String(i + 1).padStart(2, "0");
    PRODUCTS.push({ id:`${cat.id}-${n}`, cat:cat.id, name:r[0], variety:r[1], prices:[r[2], r[3]], tag:r[4] || null,
      img:`img/${IMG_PREFIX[cat.id]}-${n}.jpg` });
  });
}
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

// Cantidad en gramos o unidades: unitName(p, 120) → "120 g" / "120 unidades"
const unitName = (p, n) => catById[p.cat].unit === "u" ? `${n} ${n === 1 ? "unidad" : "unidades"}` : `${n} g`;
