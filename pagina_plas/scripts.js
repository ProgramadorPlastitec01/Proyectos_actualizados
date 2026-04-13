document.addEventListener('DOMContentLoaded', () => {
    // 0. Splash Screen Management
    const splashScreen = document.getElementById('splashScreen');
    const btnStart = document.getElementById('btnStart');
    const isSplashShown = sessionStorage.getItem('portal_splash_shown');

    // Always attach the button listener so it works after 3 mins inactivity
    if (btnStart) {
        btnStart.addEventListener('click', () => {
            splashScreen.classList.add('splash-hidden');
            document.body.classList.remove('splash-active');
            sessionStorage.setItem('portal_splash_shown', 'true');
            
            // Wait for fade out animation
            setTimeout(() => {
                splashScreen.style.display = 'none';
                if (splashScreen._animationFrame) {
                    cancelAnimationFrame(splashScreen._animationFrame);
                    splashScreen._animationFrame = null;
                }
            }, 800);
            
            // Kickstart the inactivity timer again
            if (typeof resetInactivityTimer === 'function') resetInactivityTimer();
        });
    }

    // Always initialize particles, but only animate when splash is visible
    const canvas = document.getElementById('splashParticles');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const mouse = { x: null, y: null, radius: 150 };

        const initCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        };

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.baseX = this.x;
                this.baseY = this.y;
                this.density = (Math.random() * 30) + 1;
                this.color = 'rgba(35, 57, 105, 0.22)';
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
            }

            update() {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                let forceDirectionX = dx / distance;
                let forceDirectionY = dy / distance;
                let maxDistance = mouse.radius;
                let force = (maxDistance - distance) / maxDistance;
                let directionX = forceDirectionX * force * this.density;
                let directionY = forceDirectionY * force * this.density;

                if (distance < mouse.radius) {
                    this.x -= directionX;
                    this.y -= directionY;
                } else {
                    if (this.x !== this.baseX) {
                        this.x -= (this.x - this.baseX) / 15;
                    }
                    if (this.y !== this.baseY) {
                        this.y -= (this.y - this.baseY) / 15;
                    }
                }
            }
        }

        const initParticles = () => {
            particles = [];
            // Densidad aumentada en 10% adicional (menor dividendo = mayor número)
            const numberOfParticles = (canvas.width * canvas.height) / 11700;
            for (let i = 0; i < numberOfParticles; i++) {
                particles.push(new Particle());
            }
        };

        const animateParticles = () => {
            // Only animate if splash is shown
            if (splashScreen.style.display !== 'none') {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                for (let i = 0; i < particles.length; i++) {
                    particles[i].draw();
                    particles[i].update();
                }
                splashScreen._animationFrame = requestAnimationFrame(animateParticles);
            }
        };

        window.addEventListener('resize', () => {
            if (splashScreen.style.display !== 'none') {
                initCanvas();
            }
        });
        
        splashScreen.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });
        
        splashScreen.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Expose a function to manually trigger animation when splash reappears
        splashScreen.startParticles = () => {
            // Cancelar cualquier animación previa por seguridad (evita multiplicidad)
            if (splashScreen._animationFrame) {
                cancelAnimationFrame(splashScreen._animationFrame);
                splashScreen._animationFrame = null;
            }
            // Forzar reinicio de lienzo y regenerar punticos cada vez que aparece
            initCanvas(); 
            animateParticles();
        };
    }

    // Initial state setup based on sessionStorage
    if (isSplashShown) {
        if (splashScreen) splashScreen.style.display = 'none';
        document.body.classList.remove('splash-active');
    } else {
        if (splashScreen && splashScreen.startParticles) {
            splashScreen.startParticles();
        }
    }

    // 1. Dynamic Greeting based on time
    const updateGreeting = () => {
        const welcomeHeading = document.querySelector('.welcome-section h2');
        if (!welcomeHeading) return;

        const hour = new Date().getHours();
        let greeting = 'Bienvenido de nuevo';

        if (hour >= 5 && hour < 12) greeting = 'Buenos días';
        else if (hour >= 12 && hour < 19) greeting = 'Buenas tardes';
        else greeting = 'Buenas noches';

        welcomeHeading.innerHTML = `${greeting}, <span class="highlight">Colaborador</span>`;
    };

    updateGreeting();

    // 2. Navigation & View Management
    const navBtns = document.querySelectorAll('.nav-btn');
    const categoryNav = document.getElementById('appsCategories');
    const searchInput = document.getElementById('searchApps');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const appCards = document.querySelectorAll('.app-card');

    let currentView = 'noticias';

    let currentCategory = 'all';
    let currentSearchTerm = '';
    
    // Removed Favorites Management

    const filterGrid = () => {
        // Querying dynamically to include newly added news cards
        const allCards = document.querySelectorAll('.app-card');
        
        allCards.forEach(card => {
            try {
                const titleAttr = card.getAttribute('data-title');
                const title = titleAttr ? titleAttr.toLowerCase() : '';
                const category = card.getAttribute('data-category') || '';

                // 1. Filter by Primary View
                let matchesView = false;
                if (currentView === 'apps') {
                    // In apps view, we exclude noticias and desarrollo categories
                    matchesView = category !== 'noticias' && category !== 'desarrollo';
                } else {
                    // In noticias/desarrollo views, we show only their specific category
                    matchesView = category === currentView;
                }

                // 2. Filter by Search
                const matchesSearch = title.includes(currentSearchTerm);

                // 3. Filter by Sub-Category (only applicable in Apps view)
                let matchesCategory = true;
                if (currentView === 'apps') {
                    matchesCategory = (currentCategory === 'all' || category === currentCategory);
                }

                if (matchesView && matchesSearch && matchesCategory) {
                    card.style.display = 'flex';
                    card.classList.remove('hidden-element');
                    card.style.animation = 'fadeIn 0.4s ease forwards';
                } else {
                    card.style.display = 'none';
                    card.style.setProperty('display', 'none', 'important');
                    card.classList.add('hidden-element');
                }
            } catch (err) {
                console.error("Error process card: ", err);
                card.style.display = 'none'; // Fallback
            }
        });
    };

    // --- EXECUTE INITIAL SYNC IMMEDIATELY ---
    try {
        const activeNavBtnInit = document.querySelector('.nav-btn.active');
        if (activeNavBtnInit) {
            currentView = activeNavBtnInit.getAttribute('data-view') || 'noticias';
            if (categoryNav) categoryNav.style.display = currentView === 'apps' ? 'flex' : 'none';
            if (currentView === 'desarrollo') document.body.classList.add('lab-mode-active');
            
            const welcomeBanner = document.getElementById('welcomeBanner');
            if (welcomeBanner) welcomeBanner.style.display = currentView === 'noticias' ? 'flex' : 'none';
        }
        filterGrid();
    } catch (e) {
        console.error("Initial sync error:", e);
    }
    // ------------------------------------------

    // Primary View Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentView = btn.getAttribute('data-view');

            // Reset sub-category and search when switching main views
            currentCategory = 'all';
            currentSearchTerm = '';
            if (searchInput) searchInput.value = '';
            
            // Sync category buttons state
            categoryBtns.forEach(cb => {
                cb.classList.remove('active');
                if (cb.getAttribute('data-category') === 'all') cb.classList.add('active');
            });
            
            // Restore normal greeting header
            updateGreeting();

            // Toggle visibility of category filters (only for Apps)
            categoryNav.style.display = currentView === 'apps' ? 'flex' : 'none';

            // Toggle "Lab Mode" styling for development
            if (currentView === 'desarrollo') {
                document.body.classList.add('lab-mode-active');
            } else {
                document.body.classList.remove('lab-mode-active');
            }

            // Handle Welcome Banner Visibility
            const welcomeBanner = document.getElementById('welcomeBanner');
            if (welcomeBanner) {
                welcomeBanner.style.display = currentView === 'noticias' ? 'flex' : 'none';
            }

            filterGrid();
        });
    });

    // Sub-Category Filtering (Nested)
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentCategory = btn.getAttribute('data-category');
            filterGrid();
        });
    });

    // Integrated Search
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchTerm = e.target.value.toLowerCase().trim();
            filterGrid();
        });
    }

    // 3. Ambient Animations
    document.addEventListener('mousemove', (e) => {
        const bgBlobs = document.querySelectorAll('.blob');
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;

        bgBlobs.forEach((blob, index) => {
            const speed = (index + 1) * 30;
            const x = (mouseX * speed);
            const y = (mouseY * speed);
            blob.style.transform = `translate(${x}px, ${y}px)`;
        });
    });

    // 4. Modal Management (News)
    const newsModal = document.getElementById('newsModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalDate = document.getElementById('modalDate');
    const modalBodyText = document.getElementById('modalBodyText');
    const closeBtns = document.querySelectorAll('.modal-close, .btn-close-modal');

    appCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (card.classList.contains('news-card')) {
                e.preventDefault();
                const title = card.querySelector('h3').innerText;
                const date = card.querySelector('.news-date').innerText;
                const desc = card.querySelector('.news-desc').innerText;
                const fullContent = card.querySelector('.full-content') ? card.querySelector('.full-content').innerText : desc;
                const mediaData = card.getAttribute('data-media');
                const mediaType = card.getAttribute('data-media-type');

                modalTitle.innerText = title;
                modalDate.innerText = date;
                modalBodyText.innerText = fullContent;

                // Handle Media in Modal
                const mediaContainer = document.getElementById('modalMediaContainer');
                mediaContainer.innerHTML = '';
                mediaContainer.classList.remove('active');

                if (mediaData && mediaData !== 'null') {
                    mediaContainer.classList.add('active');
                    if (mediaType.startsWith('image')) {
                        const img = document.createElement('img');
                        img.src = mediaData;
                        mediaContainer.appendChild(img);
                    } else if (mediaType.startsWith('video')) {
                        const video = document.createElement('video');
                        video.src = mediaData;
                        video.controls = true;
                        mediaContainer.appendChild(video);
                    }
                }

                newsModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Prevent scroll
            } else {
                e.preventDefault();
                const appName = card.getAttribute('data-title');
                console.log(`Accediendo a: ${appName}`);
                // Click anywhere on the card to open the link in a popup window
                const link = card.querySelector('a.app-link');
                if (link && link.href && link.href !== '#' && !link.href.endsWith('#')) {
                    const w = 1200;
                    const h = 800;
                    const left = (window.screen.width / 2) - (w / 2);
                    const top = (window.screen.height / 2) - (h / 2);
                    
                    window.open(link.href, 'AppWindow_' + appName.replace(/\s+/g, ''), `width=${w},height=${h},top=${top},left=${left},resizable=yes,scrollbars=yes,status=yes`);
                }
            }
        });
    });

    const closeModal = () => {
        newsModal.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

    window.addEventListener('click', (e) => {
        if (e.target === newsModal) closeModal();
    });

    // 5. News Management & Authorization Logic
    let isAuthorized = false; // Simulated permission state
    const btnCreateNews = document.getElementById('btnCreateNews');
    const createNewsModal = document.getElementById('createNewsModal');
    const formNews = document.getElementById('formNews');
    const cancelModalBtn = document.querySelector('.btn-cancel-modal');
    const footerTrigger = document.getElementById('footerTrigger');

    const toggleAdminMode = () => {
        isAuthorized = !isAuthorized;
        btnCreateNews.style.display = isAuthorized ? 'flex' : 'none';
        
        // Show/Hide admin actions on cards
        const adminActionContainers = document.querySelectorAll('.admin-actions');
        adminActionContainers.forEach(container => {
            container.style.display = isAuthorized ? 'flex' : 'none';
        });

        console.log(`Modo Administrador: ${isAuthorized ? 'ACTIVADO' : 'DESACTIVADO'}`);
        
        // Visual feedback on footer
        if (isAuthorized) {
            footerTrigger.style.color = 'var(--secondary-color-1)';
            footerTrigger.style.fontWeight = 'bold';
        } else {
            footerTrigger.style.color = '';
            footerTrigger.style.fontWeight = '';
        }
    };

    // --- Secret Access Logic ---
    const secretCodeModal = document.getElementById('secretCodeModal');
    const secretCodeInput = document.getElementById('secretCodeInput');
    const btnValidateCode = document.getElementById('btnValidateCode');
    const secretErrorMessage = document.getElementById('secretErrorMessage');
    const navAvisos = document.getElementById('navAvisos');
    const CORRECT_CODE = "2217";

    const openSecretModal = () => {
        if (!isAuthorized) {
            secretCodeModal.classList.add('active');
            secretCodeInput.value = '';
            secretErrorMessage.style.display = 'none';
            setTimeout(() => secretCodeInput.focus(), 100);
        } else {
            // If already authorized, we can toggle off or just stay on
            toggleAdminMode(); 
        }
    };

    // Shortcut 1: CTRL + L
    document.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
            e.preventDefault();
            openSecretModal();
        }
    });

    // Shortcut 2: 5 Clicks on Avisos Button
    let clickCount = 0;
    let clickTimer;
    if (navAvisos) {
        navAvisos.addEventListener('click', () => {
            clickCount++;
            clearTimeout(clickTimer);
            
            if (clickCount === 5) {
                openSecretModal();
                clickCount = 0;
            } else {
                clickTimer = setTimeout(() => { clickCount = 0; }, 1000);
            }
        });
    }

    // Validation Logic
    btnValidateCode.addEventListener('click', () => {
        if (secretCodeInput.value === CORRECT_CODE) {
            secretCodeModal.classList.remove('active');
            toggleAdminMode();
        } else {
            secretErrorMessage.style.display = 'block';
            secretCodeInput.value = '';
            secretCodeInput.focus();
        }
    });

    // Close modal logic for secret modal
    secretCodeModal.querySelector('.modal-close').addEventListener('click', () => {
        secretCodeModal.classList.remove('active');
    });

    secretCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') btnValidateCode.click();
    });

    // Opening News Maker
    btnCreateNews.addEventListener('click', () => {
        document.getElementById('adminModalTitle').innerText = 'Publicar Nuevo Aviso';
        document.getElementById('newsId').value = '';
        formNews.reset();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('newsDate').value = today;
        createNewsModal.classList.add('active');
    });

    const closeCreateModal = () => {
        createNewsModal.classList.remove('active');
        formNews.reset();
    };

    cancelModalBtn.addEventListener('click', closeCreateModal);

    // Form Handling
    formNews.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newsId = document.getElementById('newsId').value;
        const mediaFile = document.getElementById('newsMedia').files[0];
        
        const processSubmission = (mediaData = null, mediaType = null) => {
            const content = document.getElementById('newsContent').value;
            const summary = content.length > 90 ? content.substring(0, 87) + '...' : content;
            
            const newsData = {
                id: newsId ? parseInt(newsId) : Date.now(),
                title: document.getElementById('newsTitle').value,
                summary: summary,
                content: content,
                date: document.getElementById('newsDate').value,
                icon: document.getElementById('newsIcon').value,
                category: 'noticias',
                media: mediaData,
                mediaType: mediaType
            };

            if (newsId) {
                // Update existing
                updateNewsInDOM(newsData);
            } else {
                // Create new
                createNewsCard(newsData);
            }

            saveNews(newsData);
            closeCreateModal();
            filterGrid();
        };

        if (mediaFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                processSubmission(event.target.result, mediaFile.type);
            };
            reader.readAsDataURL(mediaFile);
        } else {
            // For updates, we might want to keep existing media if no new file is chosen
            let existingMedia = null;
            let existingMediaType = null;
            if (newsId) {
                const existingCard = document.querySelector(`.news-card[data-id="${newsId}"]`);
                if (existingCard) {
                    existingMedia = existingCard.getAttribute('data-media');
                    existingMediaType = existingCard.getAttribute('data-media-type');
                }
            }
            processSubmission(existingMedia, existingMediaType);
        }
    });

    const updateNewsInDOM = (data) => {
        const oldCard = document.querySelector(`.news-card[data-id="${data.id}"]`);
        if (oldCard) {
            oldCard.remove();
            createNewsCard(data);
        }
    };

    const createNewsCard = (data) => {
        const grid = document.getElementById('appsGrid');
        const card = document.createElement('div');
        card.className = 'app-card news-card';
        card.setAttribute('data-category', 'noticias');
        card.setAttribute('data-id', data.id);
        card.setAttribute('data-title', data.title);
        card.setAttribute('data-media', data.media || '');
        card.setAttribute('data-media-type', data.mediaType || '');
        
        // Date Formatting
        const d = new Date(data.date);
        const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
        const day = d.getUTCDate(); // Using UTC day to avoid timezone shifts
        const formattedDate = `${day} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

        let mediaTag = '';
        if (data.media) {
            mediaTag = `<span class="news-media-tag"><i class="fas fa-paperclip"></i> ${data.mediaType.startsWith('image') ? '(Imagen)' : '(Video)'}</span>`;
        }

        card.innerHTML = `
            <div class="admin-actions" style="display: ${isAuthorized ? 'flex' : 'none'};">
                <button class="admin-action-btn btn-edit-news" title="Editar"><i class="fas fa-edit"></i></button>
                <button class="admin-action-btn btn-delete-news" title="Eliminar"><i class="fas fa-trash"></i></button>
            </div>
            <span class="news-date">${formattedDate}</span>
            <div class="card-icon"><i class="${data.icon}"></i></div>
            <div class="card-content">
                <h3>${data.title}</h3>
                <p class="news-desc">${data.summary}</p>
                ${mediaTag}
                <div style="display:none;" class="full-content">${data.content}</div>
            </div>
            <div class="card-footer"><a href="#" class="app-link">Leer más <i class="fas fa-chevron-right"></i></a></div>
        `;

        // Delete Logic
        card.querySelector('.btn-delete-news').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('¿Estás seguro de eliminar este aviso?')) {
                card.remove();
                deleteNewsFromStorage(data.id);
            }
        });

        // Edit Logic
        card.querySelector('.btn-edit-news').addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('adminModalTitle').innerText = 'Editar Aviso';
            document.getElementById('newsId').value = data.id;
            document.getElementById('newsTitle').value = data.title;
            document.getElementById('newsContent').value = data.content;
            document.getElementById('newsDate').value = data.date;
            document.getElementById('newsIcon').value = data.icon;
            createNewsModal.classList.add('active');
        });

        // Modal Logic
        card.addEventListener('click', () => {
            document.getElementById('modalTitle').innerText = data.title;
            document.getElementById('modalDate').innerText = formattedDate;
            document.getElementById('modalBodyText').innerText = data.content;
            
            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = '';
            mediaContainer.classList.remove('active');

            if (data.media) {
                mediaContainer.classList.add('active');
                if (data.mediaType.startsWith('image')) {
                    const img = document.createElement('img');
                    img.src = data.media;
                    mediaContainer.appendChild(img);
                } else if (data.mediaType.startsWith('video')) {
                    const video = document.createElement('video');
                    video.src = data.media;
                    video.controls = true;
                    mediaContainer.appendChild(video);
                }
            }

            document.getElementById('newsModal').classList.add('active');
            document.body.style.overflow = 'hidden';
        });

        grid.prepend(card);
    };

    const saveNews = (item) => {
        let savedNews = JSON.parse(localStorage.getItem('portal_news') || '[]');
        const index = savedNews.findIndex(n => n.id === item.id);
        if (index > -1) {
            savedNews[index] = item;
        } else {
            savedNews.push(item);
        }
        localStorage.setItem('portal_news', JSON.stringify(savedNews));
    };

    const deleteNewsFromStorage = (id) => {
        let savedNews = JSON.parse(localStorage.getItem('portal_news') || '[]');
        savedNews = savedNews.filter(n => n.id !== id);
        localStorage.setItem('portal_news', JSON.stringify(savedNews));
    };

    const loadSavedNews = () => {
        let savedNews = JSON.parse(localStorage.getItem('portal_news') || '[]');
        savedNews.forEach(item => createNewsCard(item));
    };

    loadSavedNews(); // Load on start

    // 6. User Dropdown Logic
    const userProfileBtn = document.getElementById('userProfileBtn');
    const userDropdown = document.getElementById('userDropdown');

    if (userProfileBtn && userDropdown) {
        userProfileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!userProfileBtn.contains(e.target)) {
                userDropdown.classList.remove('active');
            }
        });
    }

    // Filter logic has been moved to the top of the file to guarantee early execution

    // Filter logic has been moved to the top of the file to guarantee early execution

    // 7. Inactivity Timeout (3 Minutes)
    let inactivityTimer;
    const INACTIVITY_LIMIT = 3 * 60 * 1000; // 3 minutes in milliseconds

    const resetInactivityTimer = () => {
        clearTimeout(inactivityTimer);
        // Only start timer if splash screen is NOT active
        if (!document.body.classList.contains('splash-active')) {
            inactivityTimer = setTimeout(showSplashScreen, INACTIVITY_LIMIT);
        }
    };

    const showSplashScreen = () => {
        if (splashScreen) {
            splashScreen.style.display = 'flex';
            if (splashScreen.startParticles) splashScreen.startParticles();
            
            // Slight delay to ensure display:flex is handled before removing class for animation
            setTimeout(() => {
                splashScreen.classList.remove('splash-hidden');
                document.body.classList.add('splash-active');
            }, 10);
        }
    };

    // Events to track user activity
    const activityEvents = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    
    activityEvents.forEach(event => {
        document.addEventListener(event, resetInactivityTimer, true);
    });

    // Initialize timer
    resetInactivityTimer();
});
