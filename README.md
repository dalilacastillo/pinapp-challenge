# PinApp Challenge

Aplicación web desarrollada como challenge técnico Frontend Angular para la gestión de clientes.

El proyecto permite registrar clientes, visualizar el listado completo, filtrar y ordenar la información, editar o eliminar registros según el rol del usuario, y consultar estadísticas calculadas a partir de los datos almacenados.

## Demo

Aplicación publicada en Firebase Hosting:

https://pinapp-challenge-3a2a3.web.app

## Repositorio

(https://github.com/dalilacastillo/pinapp-challenge)

## Tecnologías utilizadas

* Angular 15
* TypeScript
* Angular Material
* Firebase Authentication
* Firebase Firestore
* Firebase Hosting
* SCSS
* Google Fonts - Jost

## Funcionalidades principales

### Autenticación

La aplicación cuenta con login mediante Firebase Authentication.

Existen dos tipos de usuario:

* Administrador
* Usuario común

El acceso a las secciones principales se encuentra protegido mediante un guard de autenticación.

### Roles y permisos

El usuario administrador puede:

* Crear clientes
* Ver clientes
* Filtrar clientes
* Ordenar clientes
* Editar clientes
* Eliminar clientes
* Consultar estadísticas

El usuario común puede:

* Crear clientes
* Ver clientes
* Filtrar clientes
* Ordenar clientes
* Consultar estadísticas

Las acciones de edición y eliminación se encuentran visibles únicamente para el usuario administrador.

### Gestión de clientes

La aplicación permite registrar clientes con los siguientes datos:

* Nombre
* Apellido
* Edad
* Fecha de nacimiento

El listado de clientes se muestra en formato de cards responsive para mejorar la experiencia en dispositivos móviles.

Cada cliente muestra:

* Nombre y apellido
* Edad
* Fecha de nacimiento formateada
* Última modificación
* Usuario que realizó la última modificación, cuando corresponde

### Filtro y ordenamiento

La lista de clientes permite filtrar por texto y ordenar según distintos criterios:

* Nombre
* Apellido
* Edad de menor a mayor
* Edad de mayor a menor
* Fecha de nacimiento ascendente
* Fecha de nacimiento descendente

### Validaciones

El formulario utiliza Reactive Forms e incluye validaciones para:

* Campos obligatorios
* Nombre y apellido con mínimo de caracteres
* Nombre y apellido solo con letras y espacios
* Edad numérica
* Edad entre 1 y 120
* Fecha de nacimiento obligatoria
* Fecha de nacimiento no futura
* Coincidencia entre edad y fecha de nacimiento
* Detección de clientes duplicados

Cuando se detecta un cliente duplicado, la aplicación muestra una confirmación antes de continuar.

### Estadísticas

La aplicación cuenta con una sección de estadísticas calculadas en base a los clientes registrados.

Se muestran:

* Total de clientes
* Promedio de edad
* Desviación estándar
* Rango de edades

Los valores se actualizan a partir de la información guardada en Firestore.

## Usuarios de prueba

Administrador:

```text
Email: admin@pinapp.com
Password: admin123
```

Usuario común:

```text
Email: test@pinapp.com
Password: Prueba$$
```


Para generar el build productivo:

```bash
ng build
```

El resultado se genera en:

```text
dist/pinapp-challenge
```

## Deploy

El proyecto fue desplegado con Firebase Hosting.

Comando utilizado:

```bash
firebase deploy
```

URL publicada:

```text
https://pinapp-challenge-3a2a3.web.app
```

## Estructura general del proyecto

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   └── services/
│   ├── models/
│   ├── pages/
│   │   ├── customers/
│   │   ├── login/
│   │   └── statistics/
│   ├── pipes/
│   └── shared/
│       ├── confirm-dialog/
│       └── navbar/
├── assets/
└── environments/
```

## Decisiones técnicas

### Angular Material

Se utilizó Angular Material para construir una interfaz clara, consistente y responsive.

Los componentes principales utilizados fueron:

* Cards
* Form fields
* Inputs
* Buttons
* Dialogs
* Snackbars
* Toolbar
* Selects

### Cards responsive

El listado de clientes fue implementado con cards en lugar de una tabla tradicional para mejorar la visualización en dispositivos móviles.

La consigna solicita una lista de clientes con opciones de filtro y ordenamiento. La solución mantiene esos requisitos funcionales y adapta la presentación a una experiencia responsive.

### Firebase

Firebase se utilizó para:

* Autenticación de usuarios
* Persistencia de datos en Firestore
* Hosting de la aplicación


### Confirmaciones reutilizables

Se creó un componente de diálogo reutilizable para confirmar acciones importantes, como eliminar clientes o crear registros duplicados.

## Reglas de seguridad de Firestore

Las reglas de Firestore permiten lectura y creación a usuarios autenticados, y restringen edición y eliminación al usuario administrador.

```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /customers/{customerId} {
      allow read: if request.auth != null;

      allow create: if request.auth != null;

      allow update, delete: if request.auth != null
        && request.auth.token.email == "admin@pinapp.com";
    }
  }
}
```

## Estado del proyecto

Proyecto finalizado y desplegado correctamente en Firebase Hosting.
