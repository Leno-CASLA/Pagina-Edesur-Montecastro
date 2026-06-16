document.addEventListener('DOMContentLoaded', () => {
    
    // --- CONTROL DE PESTAÑAS (TABS) ---
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Remover clase activa de botones y contenidos
            navButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Añadir clase activa al elemento actual
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // --- ACCORDION INTERACTIVO (FAQ) ---
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const answer = item.querySelector('.faq-answer');
            
            // Cerrar otros si estuvieran abiertos (opcional)
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('open')) {
                    otherItem.classList.remove('open');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            // Conmutar el estado del actual
            item.classList.toggle('open');
            if (item.classList.contains('open')) {
                answer.style.maxHeight = answer.scrollHeight + "px";
            } else {
                answer.style.maxHeight = null;
            }
        });
    });

    // --- DINÁMICA DEL FORO VECINAL ---
    const forumForm = document.getElementById('forum-form');
    const forumPostsContainer = document.getElementById('forum-posts');

    forumForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Evitar recarga de página

        const name = document.getElementById('forum-name').value.trim();
        const type = document.getElementById('forum-type').value;
        const message = document.getElementById('forum-message').value.trim();

        // Crear contenedor de la tarjeta de comentario
        const postCard = document.createElement('div');
        postCard.className = `post-card tag-${type.toLowerCase()}`;

        // Estructura interna usando Template Literals
        postCard.innerHTML = `
            <div class="post-meta">
                <span class="username">${name}</span>
                <span class="badge-type">${type}</span>
            </div>
            <p class="post-text">${message}</p>
        `;

        // Insertar al principio de la lista de comentarios
        forumPostsContainer.insertBefore(postCard, forumPostsContainer.firstChild);

        // Limpiar el formulario y dar feedback visual
        forumForm.reset();
        alert('¡Mensaje publicado exitosamente en el foro vecinal!');
    });

    // --- REGISTRO DEL FORMULARIO DE SUSCRIPCIÓN ---
    const subscribeForm = document.getElementById('subscribe-form');
    
    subscribeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('sub-email').value;
        
        // Simulación de almacenamiento/registro exitoso
        alert(`Suscripción exitosa. A partir de ahora recibirás las alertas de contingencia de Monte Castro en: ${email}`);
        subscribeForm.reset();
    });
});