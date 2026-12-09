# Healthy-Focus

[Español](#español) · [English](#english)

## Español

**Cronómetro de enfoque y seguimiento de pausas frente a la pantalla**

Diseñé y desarrollé Healthy-Focus para que las personas puedan organizar sesiones de concentración, hacer pausas durante el trabajo y consultar su progreso semanal en un mismo lugar.

[Ver la demo de Healthy-Focus](https://ipanessoc.github.io/HealthyFocus/)

### El producto

- **Cronómetro de enfoque.** Registra el tiempo dedicado a una sesión y ofrece recordatorios que se pueden atender, posponer o saltar.
- **Pausas adaptables.** Permite elegir rutinas según el lugar de trabajo y seleccionar opciones sentadas.
- **Balance semanal.** Compara las pausas confirmadas con las previstas para el tiempo registrado y muestra el histórico en un calendario.
- **Progreso local.** Guarda las sesiones en el navegador y permite exportar e importar el avance como archivo JSON.

### Diseño del seguimiento

El cronómetro mide el tiempo de enfoque por separado del tiempo de descanso. El historial distingue las pausas confirmadas, saltadas y sin confirmar. El balance se basa en el tiempo y las pausas que se registraron en cada sesión.

### Desarrollo y decisiones técnicas

- **Cronómetro y recordatorios.** Separé los módulos del cronómetro y de las pausas para que cada uno administre su estado. Se comunican mediante eventos del navegador. [Cronómetro](js/main.js) · [Gestión de pausas](js/pausas.js)
- **Modelo y conservación del progreso.** Implementé el cálculo semanal en un módulo separado de la interfaz y la validación de los archivos importados. [Modelo semanal](js/daily/model.mjs) · [Copias de progreso](js/daily/backup.mjs)
- **Aplicación web instalable.** Integré Vite, animaciones de navegación con GSAP y un service worker para cargar los recursos de la aplicación sin conexión después de guardarlos en caché. [Animaciones](js/navigation/animations.mjs) · [Service worker](public/sw.js)

### Autoría

**Inti Panesso Chávez** · Desarrollador web con enfoque en seguridad · Pasto, Colombia. [GitHub](https://github.com/IPanessoC) · [LinkedIn](https://www.linkedin.com/in/inti-panesso-ch%C3%A1vez-2b2260362/)

## English

**Focus timer and screen-break tracker**

I designed and built Healthy-Focus to help people plan focus sessions, take breaks during screen-based work, and review their weekly progress in one place.

[View the Healthy-Focus demo](https://ipanessoc.github.io/HealthyFocus/)

### The product

- **Focus timer.** Tracks time spent on a session and offers reminders that users can follow, postpone, or skip.
- **Adaptable breaks.** Offers routines for different work settings and includes seated options.
- **Weekly overview.** Compares confirmed breaks with the number scheduled for the recorded focus time and displays the history in a calendar.
- **Local progress.** Saves sessions in the browser and supports exporting and importing progress as a JSON file.

### Tracking design

The timer measures focus and break time separately. The history distinguishes between confirmed, skipped, and unconfirmed breaks. The weekly overview uses the focus time and breaks recorded for each session.

### Development and engineering decisions

- **Timer and reminders.** I separated the timer and break modules so each manages its own state. They communicate through browser events. [Timer](js/main.js) · [Break scheduling](js/pausas.js)
- **Progress model and storage.** I implemented weekly calculations in a module separate from the interface and added validation for imported progress files. [Weekly model](js/daily/model.mjs) · [Progress backups](js/daily/backup.mjs)
- **Installable web app.** I integrated Vite, GSAP navigation animations, and a service worker that keeps app resources available offline after caching them. [Animations](js/navigation/animations.mjs) · [Service worker](public/sw.js)

### Author

**Inti Panesso Chávez** · Web developer focused on security · Pasto, Colombia. [GitHub](https://github.com/IPanessoC) · [LinkedIn](https://www.linkedin.com/in/inti-panesso-ch%C3%A1vez-2b2260362/)
