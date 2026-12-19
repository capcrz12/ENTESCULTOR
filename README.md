# ENTESCULTOR
Repositorio dedicado al desarrollo de la segunda versión de página web donde se alojan las obras del autor Indalecio Pérez Entrena.

***

![Badge en Desarollo](https://img.shields.io/badge/STATUS-EN%20DESAROLLO-green)

## Tabla de contenidos
* [Finalidad](#Finalidad)
* [Despliegue](#Despliegue)
* [Desarrollador](#Desarrollador)
* [Contenido](#Contenido)
* [Estructura](#Estructura)
  * [FrontEnd](#FrontEnd)
  * [BackEnd](#BackEnd)

***

## Finalidad
La finalidad de este proyecto es sustituir la primera y [original](https://www.entescultor.com/) página web de Indalecio. Con ello no se pretende mejorar la anterior,
sino desarrollar una nueva con un nuevo software y un estilo diferente. Además, como objetivos secundarios se presenta el aprendizaje
del desarrollador y autor del proyecto, Carlos Pérez Cruz, en nuevos lenguajes y metodologías de desarrollo web, de forma totalmente
autodidacta.

***

## Despliegue

La aplicación está desplegada en varios servicios externos. El código fuente se encuentra en [GitHub](https://github.com/capcrz12/ENTESCULTOR).

| Componente | Servicio | URL / detalle |
|---|---|---|
| **Frontend** (Next.js, carpeta `entescultor/`) | [Vercel](https://vercel.com/) | [https://www.entescultor.com](https://www.entescultor.com) |
| **Backend / API** (Express, carpeta `backend/`) | [Vercel](https://vercel.com/) | [https://entback.vercel.app](https://entback.vercel.app) |
| **Dominio** (`entescultor.com`) | [OVHcloud](https://www.ovhcloud.com/) | Registro del dominio; el DNS apunta al frontend en Vercel |
| **Base de datos** | [MongoDB Atlas](https://www.mongodb.com/atlas) | Base de datos `entescultor` (variable de entorno `MONGO_DB_URI`) |
| **Imágenes** | [Cloudinary](https://cloudinary.com/) | Almacenamiento en la nube; MongoDB guarda solo las URLs |

El frontend se comunica con la API a través de la variable de entorno `NEXT_PUBLIC_API_URL`, que apunta al backend en Vercel. Las imágenes se suben a Cloudinary (directamente desde el frontend en el caso de las obras, o a través del backend en el resto de entidades).

***

## Desarrollador
Carlos Pérez Cruz, estudiante de la Universidad de Granada, finalizando el grado de Ingeniería Informática, especializado en la rama de Ingeniería del Software, es el autor en su totalidad de la página web.
El estudio previo y formación en las tecnologías principales utilizadas ha sido autodidáctico (React, Nextjs, Nodejs, Express etc), aunque ciertos conocimientos de la informática han sido desarrollados en sus estudios (Diseño de Requisitos y funcionalidades, prototipado, API Rest etc).

***

## Contenido
En este repositorio podremos encontrar todo el código fuente de la aplicación web, desarrollando cada una de sus partes con esta [estructura](#Estructura), asi como los [bocetos](/documentos/bocetos.pdf) de la aplicación desarrollados en [Figma](https://www.figma.com/).

***

## Estructura
El lenguaje de programación principal del desarrollo de la aplicación es JavaScript.
El contenido del código fuente está dividido en dos partes fundamentales: El FrontEnd o "lado del cliente" y el BackEnd o "lado del servidor".

Para gestionar la aplicación, se ha usado el gestor de paquetes npm.
En este apartado se explican las tecnologías utilizadas para realizar tanto el lado del cliente como el lado del servidor: frameworks utilizados, paquetes instalados etc.

### FrontEnd
#### React
[React](https://es.react.dev/) es una librería de JS para crear interfaces de usuario. 

Versión: 18.2.0

#### Nextjs
[Nextjs](https://nextjs.org/) es el framework en el que se ha desarrollado el front de la página, el cual utiliza [React](https://es.react.dev/) como librería de javascript.

Versión: 13.4.12

#### Paquetes instalados y utilidades - Dependencias
Estos paquetes se pueden consultar en el package.json del Front

* [Axios](https://axios-http.com/). Cliente HTTP basado en promesas para conectar el navegador y nodejs.
  
  Versión: 1.5.0
* [fortawesome](https://fortawesome.com/) Conjunto de herramientas de fuentes e íconos basado en CSS.
  
  Versión: 6.4.2
* [React player](https://www.npmjs.com/package/react-player) Componente de react para reporducir vídeos a través de una URL.
  
  Versión: 2.12.0
* [React slick](https://www.npmjs.com/package/react-slick) Componente de react para generar carruseles.
  
  Versión: 0.29.0
* [React viewerjs](https://www.npmjs.com/package/react-viewerjs) Componente de react para mostrar un carrusel de imágenes.
  
  Versión: 0.1.9
* [Reactstrap](https://www.npmjs.com/package/reactstrap) Componente de react para bootstrap.
  
  Versión: 9.2.0
* [Slick carousel](https://www.npmjs.com/package/slick-carousel) Componente de react para monstrar un carrusel de componentes.
  
  Versión: 1.8.1
* [Viewerjs](https://www.npmjs.com/package/viewerjs) Componente de React para mostrar una herramienta de imagenes.
  
  Versión: 1.11.5

### BackEnd
#### Nodejs
[Nodejs](https://nodejs.org/es) es un entorno en tiempo de ejecución multiplataforma utilizado para la capa del servidor basado en el lenguaje de programación JavaScript, asíncrono, con E/S de datos en una arquitectura orientada a eventos
  
Versión: 18.18.0

#### Express
[Express](https://expressjs.com/) es el framework de nodejs que hemos utilizado para desarrollar la API. 
  
Versión: 4.18.2

#### Paquetes instalados y utilidades - Dependencias
Estos paquetes se pueden consultar en el package.json del Back

* [Cors](https://www.npmjs.com/package/cors) Middleware para utilizar [CORS](https://es.wikipedia.org/wiki/Intercambio_de_recursos_de_origen_cruzado).
  
  Versión: 2.8.5
* [Dotenv](https://www.npmjs.com/package/dotenv) Módulo para poder cargar variables de entorno del fichero .env  
  
  Versión: 16.3.1
* [Mongoose](https://mongoosejs.com/) Biblioteca de JS para conectar MongoDB con Nodejs
  
  Versión: 7.5.3
* [Mongoose-unique-validator](https://www.npmjs.com/package/mongoose-unique-validator) Plugin de mongoose para realizar una validación previa al guardado de los datos en la base de datos a través de un Schema. 
  
  Versión: 4.0.0
* [Jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) Estandar para la creación de tokens de acceso. Lo utilizamos para identificarse en la parte de gestión del [Front](#FrontEnd).
  
  Versión: 9.0.1
* [Multer](https://www.npmjs.com/package/multer) Middleware para cargar imagenes en la API. Lo usamos para guardar las imagenes en la carpeta images de la API. 
  
  Versión: 1.4.5-lts.1
* [Bcrypt](https://www.npmjs.com/package/bcrypt) Función de hashing de contraseñas utilizada para encriptar las contraseñas de los usuarios creados.
  
  Versión: 5.1.1
