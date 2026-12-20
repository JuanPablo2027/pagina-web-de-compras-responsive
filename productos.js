/* =========================================================
   CATÁLOGO FRESCANIA — lo usan la tienda (index.html) y el panel
   de administración (admin.html).
   Edita aquí nombres, precios y presentaciones.
   Fuente: listas de precios Frescania 2026.
   Para prender/apagar productos usa admin.html
   (guarda en disponibilidad.json).
   ========================================================= */
const CATEGORIES = [
  { id:"micro", name:"Microgreens", short:"Microgreens", color:"#7DB23A", dark:"#4E8A24", bg:"#EAF4DA", cover:"img/micro-02.jpg",
    desc:"Brotes tiernos de sabor intenso para dar color y frescura a tus platos.", unit:"g", sizes:["50 g","100 g"], amounts:[50,100] },
  { id:"flores", name:"Flores comestibles", short:"Flores", color:"#E0467C", dark:"#B42A5C", bg:"#FCE7EF", cover:"img/flor-12.jpg",
    desc:"Flores orgánicas para decorar postres, cócteles y platos de autor.", unit:"u", sizes:["25 unidades","40 unidades"], amounts:[25,40] },
  { id:"baby", name:"Baby leaves", short:"Baby leaves", color:"#F39A1E", dark:"#C26F07", bg:"#FFF0D6", cover:"img/baby-01.jpg",
    desc:"Hojas jóvenes y aromáticas para ensaladas gourmet y emplatados.", unit:"g", sizes:["50 g","100 g"], amounts:[50,100] },
];

/* Cada producto: [número fijo, nombre, variedad/descripción, [precios por presentación], etiquetas, opciones]
   - El número fijo da el id (micro-08) y la foto (img/micro-08.jpg): NO lo cambies ni lo reutilices.
     Para un producto nuevo usa el siguiente número libre de su categoría.
   - El orden de las filas es el orden en que se muestran.
   - Etiquetas: "mix" (Mix), "imp" (Importado), "temp" (Temporada), "fija" (Orden fija).
   - Opciones: { sizes:["20 g"], amounts:[20], unit:"g" } si el producto se vende distinto a su categoría.
   Precios: listas Frescania 2026. Microgreens y baby leaves: 50 g / 100 g. Flores: 25 / 40 unidades. */
const RAW = {
  micro: [
    [1,  "Micro Acedera Verde", "Cítrica · verde pálido", [14000, 27000]],
    [2,  "Micro Acedera Roja", "Cítrica · vena roja", [14000, 27000]],
    [3,  "Micro Arveja-Guisante", "Sugar Baby", [10200, 19750]],
    [4,  "Micro Berros", "Corn Salad", [10500, 20000]],
    [5,  "Micro Brócoli", "Calabrese", [10200, 19750]],
    [6,  "Micro Cebolla", "Junca Gold", [16000, 30000]],
    [7,  "Micro Cilantro", "Pati Morado", [10200, 19750]],
    [8,  "Micro Girasol", "Black Forest", [10200, 19750]],
    [9,  "Micro Kale", "Premier", [10200, 19750]],
    [10, "Micro Kohlrabi", "Nabo", [10200, 19750]],
    [11, "Micro Mizuna Verde", "Asiática verde", [10500, 20500]],
    [12, "Micro Mizuna Roja", "Asiática roja", [10500, 20500]],
    [13, "Micro Mostaza", "Picante", [10200, 19750]],
    [14, "Micro Nasturtium (Capuchina)", "Leguminosa", [10200, 19750]],
    [15, "Micro Pac Choi", "Acelga asiática verde", [10200, 19750]],
    [16, "Micro Rábano", "Crimson verde", [10200, 19750]],
    [17, "Micro Rábano Morado", "Sango morado", [10722, 20820]],   // lista 2026: $10.722,30
    [18, "Micro Remolacha", "Acelga asiática", [10200, 19750]],
    [19, "Micro Repollo Morado", "Red Acre", [10200, 19750]],
    [20, "Micro Rúgula", "Rocket selvática", [10200, 19750]],
    [21, "Micro Trébol Morado Silvestre", "Oxalis morado cítrico", [10200, 19750]],
    [22, "Micro Turnip Morado", "Nabo", [10200, 19750]],
    [23, "Micro Tatsoi", "Asiático", [10200, 19750]],
    [28, "Micro Wheat Grass", "Pasto de trigo", [8800, 17000]],
    [24, "Micro Mix Asiático", "Micro mizuna verde, mizuna roja, tatsoi y pac choi", [11600, 20800], ["mix"]],
    [25, "Micro Mix Suave", "Micro kale, turnip, brócoli y remolacha", [11600, 20800], ["mix"]],
    [26, "Micro Mix Picante", "Micro rábano verde, rábano morado, mostaza roja y rúgula", [11600, 20800], ["mix"]],
    [27, "Micro Mix con Pétalos", "Variedad de micro germinados con pétalos de flores comestibles", [11900, 21800], ["mix"]],
  ],
  flores: [ // precios: 25 unidades, 40 unidades
    [1,  "Nasturtium (Capuchina)", "Naranja, amarilla y roja", [8700, 15300]],
    [2,  "Estrella de Agapanto", "Agapanto azul, ligeramente picante", [8700, 15300]],
    [3,  "Viola Silvestre", "Flor de viola aromática", [8700, 15300]],
    [4,  "Moritas de Carretón", "Flor de trébol rojo, cítrica", [8700, 15300]],
    [5,  "Centaurea", "Blanca con rosado, rosada pálida y morada · pequeñas", [8700, 15300], ["temp"]],
    [6,  "Penthax", "Rosado pálido · pequeñas", [9500, 15900]],
    [7,  "Boca de Dragón", "Tamaño mediano · amarillo, rojo y rosado", [8700, 15300]],
    [8,  "Reseda", "Flor pequeña · fucsia, rosado y blanco", [8700, 15300]],
    [9,  "Pichón", "Rojo · pequeño", [8700, 15300]],
    [10, "Dianthus Surtidos", "Pequeños · rosa, blanco, fucsia y rojo", [8700, 15300]],
    [11, "Mini Pensamientos Surtidos", "Colores surtidos", [8700, 15300]],
    [14, "Flores de Saúco", "Blancas en racimo", [8700, 15300]],
    [15, "Flor de Buganvilla Pergamino", "Fucsia, salmón, rosadas y blancas", [8700, 15300]],
    [16, "Flor Marigold Mini Bicolor", "Amarilla y naranja · aromática pequeña", [10000, 19600], ["temp"]],
    [17, "Flor de Zulia", "Pequeña y dulce · lavanda y rosada", [8700, 15300], ["temp"]],
    [18, "Flor de Borraja", "Azul y blanca", [8700, 15300], ["temp"]],
    [19, "Flor Copa de Oro", "Amarilla · pequeña", [7400, 13250], ["temp"]],
    [20, "Mathiola Incana (Stock)", "Rosa antigua · mediana, tonos rosados", [8700, 15300], ["temp"]],
    [12, "Flores Comestibles Surtidas", "Pensamientos, dianthus, boca de dragón, penthax, agapanto y nasturtium", [8700, 15300], ["mix"]],
    [13, "Flores Surtidas Especial", "Flores comestibles en un color específico: azul-morado, blanco, amarillo-naranja o rojo-rosado (indícalo en las notas)", [9500, 16900], ["mix"]],
    [21, "Mix de Pétalos", "Pétalos aromáticos", [15000], ["mix"], { sizes:["20 g"], amounts:[20], unit:"g" }],
  ],
  baby: [
    [1,  "Baby Acedera Vena Roja", "Baby leaf sorrel red veined", [13750, 22250], ["imp"]],
    [2,  "Baby Nasturtium (Capuchina)", "Baby leaf", [10250, 18650]],
    [3,  "Baby Acedera Verde", "Sorrel cítrica", [13450, 25100]],
    [4,  "Baby Rúgula", "Rocket", [11850, 22800]],
    [5,  "Baby Mizuna Verde", "Mostaza japonesa mizuna", [11850, 22800]],
    [6,  "Baby Mizuna Roja", "Mostaza japonesa mizuna", [11850, 22800]],
    [7,  "Baby Pac Choi", "Acelga asiática tierna", [11850, 22800]],
    [8,  "Baby Amaranto", "Red Passion", [13750, 25450], ["imp", "temp", "fija"]],
    [9,  "Baby Leaf Mix", "Hojas tiernas: mizunas, pac choi, acederas, mostaza roja, kale rizado, repollo morado, amaranto, brócoli, acelga, espinaca, rúgula, tatsoi y pétalos de flores comestibles", [11100, 19500], ["mix"]],
    [10, "Medium Leaf Mix", "Hojas medianas: mizunas, pac choi, acederas, mostaza roja, kale rizado, repollo morado, amaranto y brócoli", [10350, 16350], ["mix"]],
    [11, "Huacatay Peruano", "Aromática fuerte", [10600, 21200], ["temp", "fija"]],
    [12, "Tallitos de Siempre Viva (Verdebella)", "Silvestre suave", [10600, 21200], ["temp"]],
    [13, "Baby Cilantro Magnum (Cimarrón)", "Cilantro", [10000, 19500], ["fija"]],
  ],
};
const IMG_PREFIX = { micro:"micro", flores:"flor", baby:"baby" };
// Productos con foto real propia (llenan toda la tarjeta). El resto usa la imagen recortada de las listas en PDF.
const FOTOS = new Set(["micro-02", "micro-03", "micro-06", "micro-16", "micro-19", "micro-21", "micro-26", "micro-27", "micro-28",
  "flores-01", "flores-02", "flores-03", "flores-04", "flores-06", "flores-07", "flores-08", "flores-09", "flores-10", "flores-11", "flores-12", "flores-13", "flores-14", "flores-15", "flores-21",
  "baby-01", "baby-02", "baby-04", "baby-06", "baby-07", "baby-08", "baby-09", "baby-10", "baby-11"]);
const TAGS = { mix:"Mix", imp:"Importado", temp:"Temporada", fija:"Orden fija" };

const PRODUCTS = [];
for (const cat of CATEGORIES) {
  for (const [num, name, variety, prices, tags = [], opts = {}] of RAW[cat.id]) {
    const n = String(num).padStart(2, "0");
    const sizes = opts.sizes || cat.sizes, amounts = opts.amounts || cat.amounts;
    if (prices.length !== sizes.length) console.warn("Precios y presentaciones no coinciden:", name);
    PRODUCTS.push({ id:`${cat.id}-${n}`, cat:cat.id, name, variety, prices, tags, sizes, amounts,
      unit: opts.unit || cat.unit, img:`img/${IMG_PREFIX[cat.id]}-${n}.jpg`, photo: FOTOS.has(`${cat.id}-${n}`) });
  }
}
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

// Cantidad en gramos o unidades: unitName(p, 120) → "120 g" / "120 unidades"
const unitName = (p, n) => p.unit === "u" ? `${n} ${n === 1 ? "unidad" : "unidades"}` : `${n} g`;
