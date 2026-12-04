# Evaluación integradora

- **Duración:** 3 horas
- **Modalidad:** individual
- **Stack:** PostgreSQL, Prisma, Express, Zod y React

## 1. Descripción

Se solicita desarrollar una aplicación web, con backend y frontend, para gestionar las entregas de un curso. Los estudiantes forman grupos y entregan actividades. El docente evalúa las entregas con una pauta y consulta el acta de notas.

## 2. Condiciones

- El trabajo es individual y sin asistentes de IA. Se permite consultar la documentación oficial y el repositorio propio del semestre.
- El diseño visual no se evalúa, pero la interfaz debe ser usable.
- Al finalizar se realiza una defensa del código. Si el código no se logra explicar, la evaluación no se aprueba.

## 3. Material entregado

El proyecto base se encuentra en <https://github.com/an-rando/evaluacion-integradora> e incluye la configuración de Express, Prisma, Zod y React, y los modelos `Usuario`, `Actividad` y `Criterio`. Un criterio es un ítem de la pauta de una actividad. Antes de comenzar se debe crear `backend/.env` a partir de `backend/.env.example`, con la base de datos personal y una clave para `JWT_SECRET`, y luego ejecutar `npm run db:reset` en `backend/` para crear las tablas y cargar el seed. El seed carga los siguientes datos:

- Un docente (`docente@ejemplo.cl`) y 12 estudiantes, listados en `prisma/seed.js`. La contraseña de todos es `clave123`.
- Tres actividades con su pauta. La primera venció hace 3 días, la segunda vence mañana y la tercera vence en 7 días.

Modelo de datos existente:

```mermaid
erDiagram
    Usuario {
        Int id PK
        String nombre
        String email UK
        String passwordHash
        Rol rol "ESTUDIANTE o DOCENTE"
    }
    Actividad {
        Int id PK
        String titulo
        String descripcion "opcional"
        DateTime fechaLimite
        Int ponderacion "porcentaje de la nota final"
    }
    Criterio {
        Int id PK
        Int actividadId FK
        String descripcion
        Int puntajeMaximo
        Int orden
    }
    Actividad ||--|{ Criterio : "tiene en su pauta"
```

## 4. Requisitos funcionales de usuario

**RF-01 Iniciar sesión.** Un usuario registrado, estudiante o docente, se identifica con su email y contraseña. Si las credenciales son válidas, el sistema inicia una sesión con acceso a las funciones de su rol. Si el email no existe o la contraseña es incorrecta, el sistema rechaza el ingreso con el mismo mensaje en ambos casos, sin revelar qué dato falló. La sesión dura 8 horas.

**RF-02 Cerrar sesión.** Un usuario con sesión activa puede cerrarla en cualquier momento. Con la sesión cerrada o vencida, el usuario no accede a ninguna función hasta volver a iniciar sesión.

**RF-03 Crear grupo.** Un estudiante sin grupo crea un grupo con un nombre y queda como su primer integrante. El nombre es obligatorio y no se puede repetir. El grupo y la incorporación del estudiante se registran juntos o no se registra ninguno. Un estudiante con grupo no puede crear otro grupo ni unirse a otro.

**RF-04 Unirse a un grupo.** Un estudiante sin grupo consulta los grupos existentes con sus integrantes y cupos disponibles, y se une a uno. Un grupo admite como máximo 3 integrantes. El sistema rechaza el ingreso a un grupo completo, incluso cuando dos estudiantes intentan ocupar el último cupo al mismo tiempo.

**RF-05 Consultar mi grupo.** Un estudiante con grupo consulta el nombre y los integrantes de su grupo. Si el grupo tiene menos de 2 integrantes, el sistema le informa que todavía no puede entregar actividades.

**RF-06 Consultar mis entregas.** Un estudiante consulta todas las actividades del curso con su fecha límite y su ponderación. Para cada actividad ve el estado de la entrega de su grupo (pendiente, entregada o evaluada), los días de atraso, el número de intentos y la nota. Solo accede a las entregas de su propio grupo. Si no tiene grupo, todas las actividades figuran como pendientes.

**RF-07 Entregar actividad.** Un estudiante cuyo grupo tiene al menos 2 integrantes entrega una actividad con la URL de su trabajo. La entrega queda a nombre de su grupo, en estado entregada y con la fecha y hora en que el sistema la recibe. Cada grupo tiene una sola entrega por actividad. Si la entrega ya existe y no está evaluada, la nueva reemplaza la URL y la fecha de la anterior y suma un intento. Una entrega evaluada no se puede modificar. Los días de atraso se cuentan desde la fecha límite, y cualquier fracción de día cuenta como un día completo. Una entrega a tiempo tiene 0 días de atraso.

**RF-08 Consultar entregas por actividad.** El docente elige una actividad y consulta la situación de todos los grupos: estado de la entrega, fecha, URL, días de atraso, intentos y nota. Los grupos sin entrega figuran como pendientes.

**RF-09 Evaluar entrega.** El docente evalúa una entrega en estado entregada con un puntaje para cada criterio de la pauta de la actividad. Cada puntaje es un número entero entre 0 y el máximo del criterio. La evaluación debe incluir todos los criterios de la pauta, sin repetidos ni criterios de otra actividad. El sistema calcula la nota en escala de 1.0 a 7.0 con 60 % de exigencia. Si p es el porcentaje del puntaje máximo obtenido, la nota es 4.0 + (p − 60) × 3.0 / 40 cuando p es 60 o más, y 1.0 + p × 2.9 / 60 cuando es menor, redondeada a un decimal. A esa nota se le descuenta 0,5 por cada día de atraso, con un mínimo de 1.0. Los puntajes y la nota se registran juntos o no se registra nada. La entrega queda evaluada y ya no admite reentregas ni nuevas evaluaciones.

**RF-10 Consultar acta de notas.** El docente consulta, para cada estudiante, su grupo, su nota en cada actividad, su nota final y su estado. Cada estudiante recibe la nota de la entrega de su grupo. Una actividad vencida sin entrega vale 1.0, también para los estudiantes sin grupo. Una actividad entregada sin evaluar, o no entregada con el plazo vigente, todavía no tiene nota. Si falta alguna nota, el estado es incompleto. Con todas las notas, la nota final es el promedio ponderado y el estado es aprobado si llega a 4.0, o reprobado si es menor.

## 5. Requisitos técnicos

- API REST en Express con Prisma sobre PostgreSQL, y frontend en React.
- Autenticación con JWT. Las contraseñas se verifican con bcrypt y la identidad del usuario se obtiene del token.
- Control de acceso por rol en la API y en el frontend.
- Validación de las entradas con Zod.
- Los errores responden un mensaje y el código HTTP que corresponda (400, 401, 403, 404 o 409), y el frontend los muestra.
- Las operaciones de RF-03, RF-04 y RF-09 usan transacciones.
