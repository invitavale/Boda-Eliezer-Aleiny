/* ============ EDITA AQUÍ LOS DATOS ============
   La fecha y hora de inicio (la recepción) van en index.html: <body data-iv-fecha="..."> */
const DATOS = {
  novio: "Eliezer",
  novia: "Aleiny",
  sitio: "Our Home Zudelyn",
  direccion: "",
  maps: "",   // pega aquí el enlace de Google Maps: el botón "Cómo llegar" sale solo cuando esté puesto
  lugares: [
    { titulo: "Recepción", img: "img/icono-copas.webp", inicio: "5:00 PM", hora: "5:00 PM a 7:00 PM" },
    { titulo: "Ceremonia", img: "img/icono-anillos.webp", hora: "7:10 PM" }
  ],
  tonos: [["vino", "Vino"], ["crema", "Crema"], ["arena", "Arena"]],
  galeria: ["img/g1.jpg", "img/g2.jpg"],
  titular: { nombre: "Aleiny I. Santana Ramos", cedula: "402-4339135-2" },
  cuentas: [
    { banco: "Banreservas", tipo: "Cuenta de ahorros", numero: "9607145897" },
    { banco: "Banco Popular", tipo: "Cuenta corriente", numero: "859520892" }
  ]
};
