# Coworkflow 3D (prototipo)

Prototipo de la propuesta didáctica para el Laboratorio 3D – Coworkflow (Escuela de Arte y Comunicación Visual, UNA). Reúne dos piezas:

- **Paisaje de aprendizaje.** Cinco etapas (Forma, Modelado, Detalle, Preparación para RA y Carga a la biblioteca). Cada etapa tiene objetivo, explicación, enlace de refuerzo, información adicional, autoevaluación y un pantallazo opcional. Se avanza al ritmo de cada persona.
- **Biblioteca del laboratorio.** Modelos con visor 3D, botón de Realidad Aumentada, código QR, ficha del proceso, voto de un clic y ranking por nivel. Incluye un modo pantalla para exhibirla fuera del laboratorio.

El prototipo no ha sido aplicado ni validado con personas usuarias. Los ocho modelos y sus fichas son ejemplos ficticios generados por código.

## Tecnología

- HTML, CSS y JavaScript sin dependencias propias. No necesita servidor de aplicaciones ni base de datos en la fase 1.
- Visor 3D y Realidad Aumentada: model-viewer de Google, versión 3.5.0, que se carga desde cdn.jsdelivr.net.
- Código QR: generador de Kazuhiko Arase (licencia MIT), incluido en `qr.js`.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Página principal |
| `estilos.css` | Diseño |
| `app.js` | Funcionamiento del paisaje y la biblioteca |
| `datos.js` | Etapas, niveles, modelos de la biblioteca y configuración |
| `qr.js` | Generador de códigos QR |
| `modelos/` | Archivos .glb de la biblioteca |
| `portadas/` | Imágenes de portada de cada modelo |

## Cómo verlo

Para que funcionen el visor 3D, la Realidad Aumentada y el código QR, el sitio debe estar **publicado en internet con https**. Si se abre `index.html` con doble clic, el navegador bloquea la carga de los modelos y solo se ven las portadas.

Opciones para publicarlo:

1. **Servidor de la universidad.** Copiar la carpeta completa a un espacio web con https.
2. **GitHub Pages (gratuito).** Crear un repositorio, subir el contenido de esta carpeta y activar Pages en la configuración del repositorio.
3. **Prueba en una computadora.** Desde esta carpeta, ejecutar `python3 -m http.server 8000` y abrir `http://localhost:8000`. Sirve para revisar el sitio, pero no para la RA en el celular.

## Cómo agregar un modelo (fase 1)

1. La persona completa la ficha en **Publicar**, revisa su archivo en el visor y descarga la ficha (`ficha-nombre.json`).
2. Envía la ficha y su archivo `.glb` a quien administra la biblioteca.
3. Quien administra guarda el `.glb` en `modelos/` y la portada en `portadas/`, con los nombres que indica la ficha.
4. Copia el contenido de la ficha dentro de la lista `MODELOS` en `datos.js`, separado por una coma del modelo anterior, y publica de nuevo la carpeta.

Se recomienda que al menos dos personas sepan hacer este procedimiento, para que la biblioteca no dependa de una sola.

## Configuración (`datos.js`)

- `periodo`: el ranking rotativo cuenta solo los votos del periodo indicado. Al cambiarlo, el ranking empieza de nuevo.
- `urlPublica`: dirección del sitio que usan los códigos QR. Si queda vacía, se usa la dirección de la barra del navegador.
- `votosDeEjemplo`: muestra votos ficticios para ilustrar el ranking. Debe pasar a `false` cuando se use con personas reales.

## Votos

En la fase 1 los votos se guardan solo en el navegador de cada dispositivo. Para que sean compartidos entre todas las personas hace falta un servicio de datos (fase 2), junto con el formulario que publica directamente.

## Lista de prueba en el celular

- [ ] El sitio abre con https.
- [ ] El modelo gira con el dedo.
- [ ] Aparece el botón **Ver en tu espacio (RA)** en un Android compatible con ARCore.
- [ ] El modelo aparece en el espacio con su tamaño real.
- [ ] Probar en iPhone (la documentación consultada no describe ese caso).
- [ ] El código QR abre la página del modelo.
- [ ] El voto se registra y cambia el ranking.
