document.addEventListener('DOMContentLoaded', () => {
    
    // --- LIMPIEZA AUTOMÁTICA DE LA MEMORIA DE PRUEBAS VIEJAS ---
    if (!localStorage.getItem('comuna10_clean_v3')) {
        localStorage.removeItem('local_posts');
        localStorage.removeItem('local_users');
        localStorage.removeItem('forum_user');
        localStorage.setItem('comuna10_clean_v3', 'true');
    }

    // --- ESTADO INICIAL ---
    let localUsersDB = JSON.parse(localStorage.getItem('local_users')) || [];
    let currentUser = JSON.parse(localStorage.getItem('forum_user')) || null;

    const initialPosts = [
        {
            id: "post-1",
            user: { name: "Vecino_Jonte", avatar: "fotodefault.jpg" },
            type: "Inconformidad",
            text: "Ayer a la noche sufrimos tres bajas de tensión seguidas cerca de Plaza Banff. Tuve que apagar la computadora de escritorio por miedo a que se queme la fuente. ¡Exigimos mantenimiento!",
            date: Date.now() - 24 * 60 * 60 * 1000, // Hace 1 día
            replies: []
        },
        {
            id: "post-2",
            user: { name: "Vecino_Segurola", avatar: "fotodefault.jpg" },
            type: "Propuesta",
            text: "Deberíamos coordinar un reclamo colectivo al ENRE a través de la Junta Comunal para pedir que se obligue a las distribuidoras a realizar obras de infraestructura serias.",
            date: Date.now() - 2 * 60 * 60 * 1000, // Hace 2 horas
            replies: [
                {
                    user: { name: "Vecino_Jonte", avatar: "fotodefault.jpg" },
                    text: "¡Adhiero completamente! Contá con mi firma si arman el petitorio digital.",
                    date: Date.now() - 1 * 60 * 60 * 1000 // Hace 1 hora
                }
            ]
        }
    ];

    let localPosts = JSON.parse(localStorage.getItem('local_posts')) || initialPosts;
    if (!localStorage.getItem('local_posts')) {
        localStorage.setItem('local_posts', JSON.stringify(localPosts));
    }

    // --- SELECTORES DOM ---
    const authHeaderBlock = document.getElementById('auth-header-block');
    const forumAuthWrapper = document.getElementById('forum-auth-wrapper');
    const forumForm = document.getElementById('forum-form');
    const postingUserAvatar = document.getElementById('posting-user-avatar');
    const postingUserName = document.getElementById('posting-user-name');
    const forumPostsContainer = document.getElementById('forum-posts');

    // Selectores para actualizar etiquetas de los archivos estéticos
    const regAvatarInput = document.getElementById('reg-avatar');
    const regAvatarName = document.getElementById('reg-avatar-name');
    const editAvatarInput = document.getElementById('edit-avatar');
    const editAvatarName = document.getElementById('edit-avatar-name');

    // --- FUNCIONES AUXILIARES ---
    function convertFileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Calcula el tiempo transcurrido simulando el formato de YouTube
    function getRelativeTime(timestamp) {
        if (!timestamp) return "hace algún tiempo";
        const now = Date.now();
        const diff = now - timestamp;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `hace ${days} ${days === 1 ? 'día' : 'días'}`;
        if (hours > 0) return `hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
        if (minutes > 0) return `hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
        return "hace unos segundos";
    }

    // --- CONTROL INTERACTIVO DE NOMBRES DE ARCHIVOS ---
    if (regAvatarInput && regAvatarName) {
        regAvatarInput.addEventListener('change', (e) => {
            regAvatarName.textContent = e.target.files[0] ? e.target.files[0].name : "Ningún archivo seleccionado";
        });
    }

    if (editAvatarInput && editAvatarName) {
        editAvatarInput.addEventListener('change', (e) => {
            editAvatarName.textContent = e.target.files[0] ? e.target.files[0].name : "Ningún archivo seleccionado";
        });
    }

    // --- LÓGICA DE RENDERIZADO SEGURO (Anti-XSS) ---
    function renderForumPosts() {
        forumPostsContainer.innerHTML = '';

        localPosts.forEach(post => {
            const postCard = document.createElement('div');
            postCard.className = `post-card tag-${post.type.toLowerCase()}`;

            const postMeta = document.createElement('div');
            postMeta.className = 'post-meta';
            
            const userInfo = document.createElement('div');
            userInfo.className = 'post-user-info';
            const avatar = document.createElement('img');
            avatar.src = post.user.avatar;
            avatar.className = 'avatar-sm';
            
            const username = document.createElement('span');
            username.className = 'username';
            username.textContent = post.user.name;

            // Elemento de fecha para el posteo
            const postDate = document.createElement('span');
            postDate.className = 'post-date';
            postDate.textContent = getRelativeTime(post.date);
            
            userInfo.appendChild(avatar);
            userInfo.appendChild(username);
            userInfo.appendChild(postDate); // Se renderiza al lado del usuario
            
            const badge = document.createElement('span');
            badge.className = 'badge-type';
            badge.textContent = post.type;
            
            postMeta.appendChild(userInfo);
            postMeta.appendChild(badge);

            const postText = document.createElement('p');
            postText.className = 'post-text';
            postText.textContent = post.text;

            const postActions = document.createElement('div');
            postActions.className = 'post-actions';
            
            if (currentUser) {
                const btnReply = document.createElement('button');
                btnReply.className = 'btn-action-reply btn-trigger-reply';
                btnReply.textContent = '💬 Responder';
                btnReply.dataset.id = post.id;
                btnReply.onclick = () => {
                    document.getElementById(`reply-form-container-${post.id}`).classList.toggle('hidden');
                };
                postActions.appendChild(btnReply);
            } else {
                const helpSpan = document.createElement('span');
                helpSpan.className = 'file-input-help';
                helpSpan.textContent = 'Ingresá a tu cuenta para responderle a este vecino.';
                postActions.appendChild(helpSpan);
            }

            const replyContainer = document.createElement('div');
            replyContainer.className = 'reply-form-container hidden';
            replyContainer.id = `reply-form-container-${post.id}`;
            
            replyContainer.innerHTML = `
                <form class="reply-form" data-post-id="${post.id}">
                    <textarea class="reply-textarea" rows="2" placeholder="Escribí tu respuesta..." required></textarea>
                    <div class="reply-actions-row">
                        <button type="button" class="btn-reply-cancel" data-id="${post.id}">Cancelar</button>
                        <button type="submit" class="btn-reply-submit">Enviar Respuesta</button>
                    </div>
                </form>
            `;

            postCard.appendChild(postMeta);
            postCard.appendChild(postText);
            postCard.appendChild(postActions);
            postCard.appendChild(replyContainer);

            if (post.replies && post.replies.length > 0) {
                const repliesDiv = document.createElement('div');
                repliesDiv.className = 'post-replies';
                post.replies.forEach(reply => {
                    const replyCard = document.createElement('div');
                    replyCard.className = 'reply-card';
                    replyCard.innerHTML = `
                        <div class="reply-meta">
                            <img src="${reply.user.avatar}" class="avatar-sm">
                            <span class="reply-username">${reply.user.name}</span>
                            <span class="reply-date">${getRelativeTime(reply.date)}</span>
                        </div>
                        <p class="reply-text">${reply.text}</p>
                    `;
                    repliesDiv.appendChild(replyCard);
                });
                postCard.appendChild(repliesDiv);
            }

            forumPostsContainer.appendChild(postCard);
        });

        document.querySelectorAll('.btn-reply-cancel').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                document.getElementById(`reply-form-container-${id}`).classList.add('hidden');
            });
        });

        document.querySelectorAll('.reply-form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const postId = form.getAttribute('data-post-id');
                const text = form.querySelector('.reply-textarea').value.trim();
                if (!currentUser) return;

                const post = localPosts.find(p => p.id === postId);
                if (post) {
                    if (!post.replies) post.replies = [];
                    // Se guarda la propiedad 'date' con el timestamp actual al responder
                    post.replies.push({ 
                        user: { name: currentUser.name, avatar: currentUser.avatar }, 
                        text: text,
                        date: Date.now() 
                    });
                    localStorage.setItem('local_posts', JSON.stringify(localPosts));
                    renderForumPosts();
                }
            });
        });
    }

    // --- AUTH (ESTRUCTURA CONTROLADA DINÁMICAMENTE) ---
    function checkAuthStatus() {
        if (currentUser) {
            authHeaderBlock.classList.add('logged-in'); 
            authHeaderBlock.innerHTML = `
                <div class="user-profile-header">
                    <img src="${currentUser.avatar}" alt="Avatar" class="avatar">
                    <div class="user-info-block">
                        <div class="user-name-hdr">${currentUser.name}</div>
                        <div class="user-buttons-row">
                            <button class="btn-edit-profile" id="btn-open-edit">✏️ Editar</button>
                            <button class="btn-logout" id="btn-logout-act">Cerrar Sesión</button>
                        </div>
                    </div>
                </div>
            `;
            document.getElementById('btn-logout-act').addEventListener('click', () => {
                localStorage.removeItem('forum_user');
                currentUser = null;
                checkAuthStatus();
            });
            document.getElementById('btn-open-edit').addEventListener('click', () => {
                document.getElementById('edit-profile-modal').classList.remove('hidden');
                document.getElementById('edit-name').value = currentUser.name;
                if (editAvatarName) editAvatarName.textContent = "Ningún archivo seleccionado";
            });

            forumAuthWrapper.classList.add('hidden');
            forumForm.classList.remove('hidden');
            postingUserAvatar.src = currentUser.avatar;
            postingUserName.textContent = currentUser.name;
        } else {
            authHeaderBlock.classList.remove('logged-in'); 
            authHeaderBlock.innerHTML = `<button class="btn-header-login" id="btn-header-go-forum">Ingresar al Foro</button>`;
            document.getElementById('btn-header-go-forum').addEventListener('click', () => {
                document.querySelector('[data-tab="foro"]').click();
            });
            forumAuthWrapper.classList.remove('hidden');
            forumForm.classList.add('hidden');
        }
        renderForumPosts();
    }

    // --- FORMULARIOS ---
    document.getElementById('local-register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim().toLowerCase();
        const password = document.getElementById('reg-password').value;
        const avatarFile = document.getElementById('reg-avatar').files[0];

        if (localUsersDB.some(u => u.email === email)) return alert("El correo ya existe.");
        
        let userAvatar = "fotodefault.jpg";
        if (avatarFile) userAvatar = await convertFileToBase64(avatarFile);

        const newUser = { name, email, password, avatar: userAvatar };
        localUsersDB.push(newUser);
        localStorage.setItem('local_users', JSON.stringify(localUsersDB));
        currentUser = { name, email, avatar: userAvatar };
        localStorage.setItem('forum_user', JSON.stringify(currentUser));
        
        checkAuthStatus();
        e.target.reset();
        if (regAvatarName) regAvatarName.textContent = "Ningún archivo seleccionado";
    });

    document.getElementById('local-login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;
        const user = localUsersDB.find(u => u.email === email && u.password === password);
        
        if (user) {
            currentUser = { name: user.name, email: user.email, avatar: user.avatar };
            localStorage.setItem('forum_user', JSON.stringify(currentUser));
            checkAuthStatus();
        } else {
            alert("Datos incorrectos.");
        }
    });

    // --- LÓGICA DE EDICIÓN DE PERFIL ---
    document.getElementById('btn-cancel-edit').addEventListener('click', () => {
        document.getElementById('edit-profile-modal').classList.add('hidden');
        if (editAvatarName) editAvatarName.textContent = "Ningún archivo seleccionado";
    });

    document.getElementById('edit-profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = document.getElementById('edit-name').value.trim();
        const avatarInput = document.getElementById('edit-avatar').files[0];
        const oldName = currentUser.name;

        if (avatarInput) {
            currentUser.avatar = await convertFileToBase64(avatarInput);
        }
        currentUser.name = newName;

        const userIndex = localUsersDB.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            localUsersDB[userIndex].name = newName;
            localUsersDB[userIndex].avatar = currentUser.avatar;
            localStorage.setItem('local_users', JSON.stringify(localUsersDB));
        }

        localPosts.forEach(post => {
            if (post.user.name === oldName) {
                post.user.name = newName;
                post.user.avatar = currentUser.avatar;
            }
            if (post.replies) {
                post.replies.forEach(reply => {
                    if (reply.user.name === oldName) {
                        reply.user.name = newName;
                        reply.user.avatar = currentUser.avatar;
                    }
                });
            }
        });

        localStorage.setItem('forum_user', JSON.stringify(currentUser));
        localStorage.setItem('local_posts', JSON.stringify(localPosts));
        
        document.getElementById('edit-profile-modal').classList.add('hidden');
        if (editAvatarName) editAvatarName.textContent = "Ningún archivo seleccionado";
        
        alert("Perfil actualizado correctamente.");
        checkAuthStatus();
        renderForumPosts();
    });

    forumForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('forum-type').value;
        const text = document.getElementById('forum-message').value.trim();
        // Se añade 'date: Date.now()' al instanciar un nuevo posteo
        const newPost = { 
            id: `post-${Date.now()}`, 
            user: { name: currentUser.name, avatar: currentUser.avatar }, 
            type, 
            text, 
            date: Date.now(), 
            replies: [] 
        };
        localPosts.unshift(newPost);
        localStorage.setItem('local_posts', JSON.stringify(localPosts));
        e.target.reset();
        renderForumPosts();
    });

    // --- UI EVENTS ---
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-tab')).classList.add('active');
        });
    });

    document.querySelectorAll('.faq-question').forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            item.classList.toggle('open');
            const answer = item.querySelector('.faq-answer');
            answer.style.maxHeight = item.classList.contains('open') ? answer.scrollHeight + "px" : null;
        });
    });

    document.getElementById('subscribe-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert("Suscripción exitosa.");
        e.target.reset();
    });

    document.getElementById('tab-login').addEventListener('click', () => {
        document.getElementById('tab-login').classList.add('active');
        document.getElementById('tab-register').classList.remove('active');
        document.getElementById('local-login-form').classList.remove('hidden');
        document.getElementById('local-register-form').classList.add('hidden');
    });
    
    document.getElementById('tab-register').addEventListener('click', () => {
        document.getElementById('tab-register').classList.add('active');
        document.getElementById('tab-login').classList.remove('active');
        document.getElementById('local-register-form').classList.remove('hidden');
        document.getElementById('local-login-form').classList.add('hidden');
    });

    checkAuthStatus();
});