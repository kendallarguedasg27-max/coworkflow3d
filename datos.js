/* Datos del prototipo Coworkflow 3D.
   Para agregar un modelo a la biblioteca (fase 1): copiar la ficha que se descarga en "Publicar",
   pegarla en la lista MODELOS y guardar el archivo .glb en la carpeta modelos/ y la portada en portadas/. */
window.COWORK = {
  config: {
    periodo: "II ciclo 2026",            // el ranking rotativo cuenta solo los votos de este periodo
    urlPublica: "",                       // dirección pública del sitio. Vacía = se toma de la barra del navegador
    votosDeEjemplo: true                  // muestra votos ficticios para ilustrar el ranking
  },

  NIVELES: [
    { id: "inicial", nombre: "Inicial", puntos: "●○○", texto: "Primera vez con modelado 3D. Recorre el núcleo de cada etapa." },
    { id: "intermedio", nombre: "Intermedio", puntos: "●●○", texto: "Ya modelaste antes. Suma las extensiones de cada etapa." },
    { id: "experiencia", nombre: "Con experiencia", puntos: "●●●", texto: "Empieza en la etapa que necesites y acompaña a otras personas." }
  ],

  ETAPAS: [
    {
      n: 1, nombre: "Forma", sub: "Bloque base",
      objetivo: "Construir la forma general del objeto con figuras básicas y definir su proporción y escala.",
      explicacion: "Todo modelo empieza como un bloque. Antes de los detalles se arma la silueta con figuras simples y se revisa que las proporciones y el tamaño real sean correctos.",
      pasos: [
        "Agrega figuras básicas con <kbd>Shift</kbd> + <kbd>A</kbd> y elige Malla (cubo, cilindro o esfera).",
        "Mueve, rota y escala cada figura con <kbd>G</kbd>, <kbd>R</kbd> y <kbd>S</kbd>. Después de la tecla puedes escribir <kbd>X</kbd>, <kbd>Y</kbd> o <kbd>Z</kbd> para limitar el cambio a un eje.",
        "Revisa el objeto de frente, de lado y desde arriba con las teclas <kbd>1</kbd>, <kbd>3</kbd> y <kbd>7</kbd> del teclado numérico.",
        "Abre el panel lateral con <kbd>N</kbd> y anota las medidas reales del objeto en Dimensiones."
      ],
      extension: "Agrega una imagen de referencia (<kbd>Shift</kbd> + <kbd>A</kbd>, Imagen, Referencia) para ajustar las proporciones a un objeto real o a un boceto.",
      criterios: [
        "La silueta se reconoce de frente, de lado y desde arriba.",
        "Las proporciones entre las partes son coherentes.",
        "El objeto tiene medidas reales definidas."
      ],
      evidencia: "Pantallazo de la forma base en una vista que muestre la silueta."
    },
    {
      n: 2, nombre: "Modelado", sub: "Geometría",
      objetivo: "Refinar la geometría del objeto a partir de la forma base.",
      explicacion: "En el modo de edición se trabaja con vértices, aristas y caras. Pocas herramientas bien usadas bastan para pasar de un bloque a una forma reconocible.",
      pasos: [
        "Entra y sal del modo de edición con <kbd>Tab</kbd>.",
        "Cambia entre vértices, aristas y caras con <kbd>1</kbd>, <kbd>2</kbd> y <kbd>3</kbd>.",
        "Extruye con <kbd>E</kbd>, inserta caras con <kbd>I</kbd>, agrega cortes en bucle con <kbd>Ctrl</kbd> + <kbd>R</kbd> y bisela con <kbd>Ctrl</kbd> + <kbd>B</kbd>.",
        "Suaviza con el modificador Subdivision Surface y usa Mirror si el objeto es simétrico."
      ],
      extension: "Procura que la malla tenga sobre todo caras de cuatro lados y aplica los modificadores antes de exportar. Si el modelo queda pesado, el modificador Decimate reduce la cantidad de triángulos.",
      criterios: [
        "La forma refinada mantiene las proporciones de la etapa 1.",
        "No hay caras sueltas ni huecos visibles.",
        "La cantidad de polígonos es moderada. Puedes verla en Superposiciones, Estadísticas."
      ],
      evidencia: "Pantallazo del modelo refinado en modo de edición o en modo objeto."
    },
    {
      n: 3, nombre: "Detalle", sub: "Materiales",
      objetivo: "Dar color, material y textura al objeto.",
      explicacion: "Los materiales definen cómo se ve la superficie. Para que el modelo se vea igual en el celular conviene usar el material de base de Blender (Principled BSDF) con color, metalicidad y rugosidad.",
      pasos: [
        "Abre la pestaña Material y crea un material nuevo.",
        "Ajusta Base Color, Metallic y Roughness.",
        "Para dar otro material a una parte, selecciona sus caras en modo de edición y usa Asignar.",
        "Revisa el resultado con la vista de material (<kbd>Z</kbd> y Vista previa de material)."
      ],
      extension: "Desenvuelve el modelo con <kbd>U</kbd> para aplicar texturas de imagen. Las texturas procedurales no pasan directamente al archivo para RA y se deben hornear (bake) como imagen.",
      criterios: [
        "Cada parte tiene un material definido.",
        "Los colores y acabados ayudan a reconocer el objeto.",
        "Se usó el material de base Principled BSDF."
      ],
      evidencia: "Pantallazo del modelo con la vista de material activa."
    },
    {
      n: 4, nombre: "Preparación para RA", sub: "Exportar GLB",
      objetivo: "Dejar el modelo listo para verse en Realidad Aumentada en un celular.",
      explicacion: "En RA el objeto aparece en el espacio real, así que importan la escala, la posición y el peso del archivo. El formato GLB reúne la geometría y los materiales en un solo archivo fácil de compartir.",
      pasos: [
        "Aplica la escala y la rotación con <kbd>Ctrl</kbd> + <kbd>A</kbd>.",
        "Deja el objeto centrado y apoyado sobre el suelo, con su base en Z = 0.",
        "Exporta en Archivo, Exportar, glTF 2.0 y elige el formato glTF Binary (.glb).",
        "Prueba el archivo en la página Publicar de este sitio, que lo muestra en el visor 3D antes de enviarlo."
      ],
      extension: "Si el archivo pesa varios megabytes, reduce el tamaño de las texturas y la cantidad de triángulos. Prueba el modelo en más de un celular.",
      criterios: [
        "El objeto tiene su tamaño real.",
        "Está centrado y apoyado sobre el suelo.",
        "El archivo .glb se ve completo en el visor."
      ],
      evidencia: "Captura del modelo en el visor o de la prueba en el celular."
    },
    {
      n: 5, nombre: "Carga a la biblioteca", sub: "Ficha y reflexión",
      objetivo: "Publicar el modelo en la biblioteca del laboratorio y documentar su proceso.",
      explicacion: "La ficha de proceso deja registro de cómo se hizo el modelo, para que otras personas aprendan de él y el conocimiento no dependa de una sola persona.",
      pasos: [
        "Completa la ficha en la página Publicar: objetivo, tecnologías, participantes, duración y dificultades.",
        "Adjunta el archivo .glb y, si quieres, una imagen de portada.",
        "Responde la reflexión breve de esta etapa.",
        "Descarga la ficha y envíala con el archivo a quien administra la biblioteca."
      ],
      extension: "Escribe una guía corta del proceso para que otra persona pueda repetirlo.",
      criterios: [
        "La ficha está completa.",
        "El modelo se ve en el visor.",
        "La reflexión describe lo aprendido y una dificultad."
      ],
      evidencia: "Pantallazo de la ficha completa o del modelo publicado.",
      reflexion: [
        "¿Qué aprendiste en este recorrido?",
        "¿Qué dificultad tuviste y cómo la resolviste?",
        "¿Qué harías distinto la próxima vez?"
      ]
    }
  ],

  /* Modelos de ejemplo. Son ficticios y se generaron por código para probar el prototipo. */
  MODELOS: [
    { id: "taza", archivo: "modelos/taza.glb", portada: "portadas/taza.png", medidas_cm: [15.0, 9.0, 15.0], triangulos: 3392,
      titulo: "Taza de café con plato", autoria: "Estudiante de ejemplo A", nivel: "inicial",
      objetivo: "Practicar el modelado por revolución con un objeto cotidiano.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "1 persona", duracion: "3 sesiones cortas",
      dificultades: "Unir el asa al cuerpo sin que se notara la separación.",
      etapas: ["Cilindros para la taza y un disco para el plato.", "Perfil girado alrededor de un eje y asa con forma de anillo.", "Cerámica clara, franja azul y café con brillo.", "Escala real de 9 cm de alto y base sobre el suelo.", "Ficha completa y reflexión sobre el modelado por revolución."],
      votosEjemplo: { suma: 38, n: 9 } },
    { id: "silla", archivo: "modelos/silla.glb", portada: "portadas/silla.png", medidas_cm: [44.0, 88.0, 44.0], triangulos: 504,
      titulo: "Silla de madera", autoria: "Estudiante de ejemplo B", nivel: "inicial",
      objetivo: "Construir un mueble a escala real con figuras básicas.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "2 personas", duracion: "2 sesiones cortas",
      dificultades: "Alinear las patas traseras con el respaldo.",
      etapas: ["Cubos para asiento y respaldo, cilindros para las patas.", "Travesaños y tablillas del respaldo.", "Madera mate y cojín de tela.", "Medidas reales de 88 cm de alto.", "Ficha completa."],
      votosEjemplo: { suma: 30, n: 8 } },
    { id: "agua", archivo: "modelos/agua.glb", portada: "portadas/agua.png", medidas_cm: [25.4, 16.4, 11.6], triangulos: 3136,
      titulo: "Molécula de agua", autoria: "Estudiante de ejemplo C", nivel: "inicial",
      objetivo: "Representar la geometría de una molécula para apoyar un curso de química.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "1 persona", duracion: "1 sesión",
      dificultades: "Ubicar los átomos de hidrógeno con el ángulo de 104,5 grados.",
      etapas: ["Tres esferas y dos cilindros.", "Ajuste del ángulo entre los enlaces.", "Colores convencionales: oxígeno rojo e hidrógeno blanco.", "Escala ampliada para verla sobre una mesa.", "Ficha completa."],
      votosEjemplo: { suma: 27, n: 6 } },
    { id: "jarron", archivo: "modelos/jarron.glb", portada: "portadas/jarron.png", medidas_cm: [23.2, 34.0, 23.2], triangulos: 2304,
      titulo: "Jarrón esmaltado", autoria: "Estudiante de ejemplo D", nivel: "intermedio",
      objetivo: "Explorar materiales con brillo y franjas de color.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "1 persona", duracion: "3 sesiones cortas",
      dificultades: "Lograr que el borde dorado se viera metálico en el celular.",
      etapas: ["Perfil del jarrón dibujado como curva.", "Pared interior para que el jarrón quede hueco.", "Esmalte azul, franja blanca y borde metálico.", "Revisión del peso del archivo.", "Ficha y guía corta del proceso."],
      votosEjemplo: { suma: 28, n: 7 } },
    { id: "lampara", archivo: "modelos/lampara.glb", portada: "portadas/lampara.png", medidas_cm: [31.4, 32.2, 15.6], triangulos: 2688,
      titulo: "Lámpara de escritorio", autoria: "Estudiantes de ejemplo E y F", nivel: "intermedio",
      objetivo: "Articular un objeto con varias piezas y un material que emite luz.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "2 personas", duracion: "4 sesiones cortas",
      dificultades: "Orientar la pantalla para que la luz apuntara hacia la mesa.",
      etapas: ["Base, dos brazos y pantalla como bloques.", "Uniones esféricas y pantalla cónica.", "Metal en los brazos y material emisivo en el bombillo.", "Escala real y base apoyada en el suelo.", "Ficha completa."],
      votosEjemplo: { suma: 18, n: 5 } },
    { id: "metano", archivo: "modelos/metano.glb", portada: "portadas/metano.png", medidas_cm: [27.7, 24.5, 27.7], triangulos: 5248,
      titulo: "Molécula de metano", autoria: "Estudiante de ejemplo G", nivel: "intermedio",
      objetivo: "Modelar la geometría tetraédrica del metano.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "1 persona", duracion: "2 sesiones cortas",
      dificultades: "Calcular las direcciones de los cuatro enlaces.",
      etapas: ["Una esfera central y cuatro externas.", "Enlaces orientados como un tetraedro.", "Colores convencionales de carbono e hidrógeno.", "Un hidrógeno hacia arriba para que la molécula se apoye bien.", "Ficha completa."],
      votosEjemplo: { suma: 29, n: 7 } },
    { id: "carreta", archivo: "modelos/carreta.glb", portada: "portadas/carreta.png", medidas_cm: [136.0, 100.8, 291.8], triangulos: 7052,
      titulo: "Carreta típica", autoria: "Estudiantes de ejemplo H e I", nivel: "experiencia",
      objetivo: "Modelar una carreta con su rueda decorada como pieza de patrimonio cultural.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "2 personas", duracion: "6 sesiones",
      dificultades: "Dividir la rueda en sectores de colores sin aumentar demasiado el peso del archivo.",
      etapas: ["Cajón, ruedas y lanza como bloques.", "Sectores de la rueda, barandas y eje.", "Rojo, amarillo, azul y blanco en la decoración.", "Escala real y lanza apoyada en el suelo.", "Ficha y guía corta para repetir la rueda."],
      votosEjemplo: { suma: 47, n: 10 } },
    { id: "casona", archivo: "modelos/casona.glb", portada: "portadas/casona.png", medidas_cm: [57.0, 27.2, 38.0], triangulos: 848,
      titulo: "Casona de corredor (maqueta)", autoria: "Estudiante de ejemplo J", nivel: "experiencia",
      objetivo: "Elaborar la maqueta digital de una casona genérica para una mediación sobre patrimonio.",
      tecnologias: ["Blender", "Exportador glTF 2.0"], participantes: "1 persona", duracion: "5 sesiones",
      dificultades: "Mantener la escala de maqueta en columnas, puertas y ventanas.",
      etapas: ["Volumen de la casa, corredor y techo.", "Columnas, puertas y ventanas.", "Pared clara, zócalo de color y teja.", "Escala de maqueta de 57 cm de ancho.", "Ficha completa."],
      votosEjemplo: { suma: 31, n: 7 } }
  ]
};
