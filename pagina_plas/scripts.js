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
            // Reducida la densidad de partículas para evitar lag en dispositivos menos potentes
            const numberOfParticles = (canvas.width * canvas.height) / 25000;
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
        let greeting = 'Bienvenido';

        if (hour >= 6 && hour < 12) greeting = 'Buenos días';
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

    let currentView = 'apps';

    let currentCategory = 'all';
    let currentSearchTerm = '';

    // Removed Favorites Management

    const filterGrid = () => {
        // Reuse cached appCards (captured at line ~167) to avoid repeated DOM queries
        appCards.forEach(card => {
            const title = (card.getAttribute('data-title') || '').toLowerCase();
            const category = card.getAttribute('data-category') || '';

            // 1. Filter by Primary View
            let matchesView = (currentView === 'apps') ? (category !== 'desarrollo' && category !== 'historico') : (category === currentView);

            // 2. Filter by Search
            const matchesSearch = title.includes(currentSearchTerm);

            // 3. Filter by Sub-Category
            let matchesCategory = (currentView !== 'apps' || currentCategory === 'all' || category === currentCategory);

            if (matchesView && matchesSearch && matchesCategory) {
                card.style.display = 'flex';
                card.classList.remove('hidden-element');
            } else {
                card.style.display = 'none';
                card.classList.add('hidden-element');
            }
        });

        // Refresh reveal animation for newly visible cards (uses singleton observer)
        // Reveal animation disabled for maximum UI smoothness
        // if (typeof initRevealAnimation === 'function') initRevealAnimation();
    };

    // --- EXECUTE INITIAL SYNC IMMEDIATELY ---
    try {
        const activeNavBtnInit = document.querySelector('.nav-btn.active');
        if (activeNavBtnInit) {
            currentView = activeNavBtnInit.getAttribute('data-view') || 'apps';
            if (categoryNav) categoryNav.style.display = currentView === 'apps' ? 'flex' : 'none';
            if (currentView === 'desarrollo') document.body.classList.add('lab-mode-active');
            if (currentView === 'historico') document.body.classList.add('hist-mode-active');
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
                document.body.classList.remove('hist-mode-active');
            } else if (currentView === 'historico') {
                document.body.classList.add('hist-mode-active');
                document.body.classList.remove('lab-mode-active');                
            } else {
                document.body.classList.remove('lab-mode-active');
                document.body.classList.remove('hist-mode-active');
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
    // Search with Debounce for performance
    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentSearchTerm = e.target.value.toLowerCase();
                filterGrid();
            }, 100); // 100ms debounce
        });
    }

    // 3. Ambient Animations (Optimized with LERP)
    const initAmbientParallax = () => {
        const bgBlobs = document.querySelectorAll('.blob');
        if (!bgBlobs.length) return;

        let mouseX = 0, mouseY = 0;
        let currentX = 0, currentY = 0;
        let isMoving = false;

        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 40;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 40;
            isMoving = true;
        }, { passive: true });

        const animate = () => {
            // Only compute LERP when there is actual mouse movement or residual motion
            if (isMoving || Math.abs(mouseX - currentX) > 0.05 || Math.abs(mouseY - currentY) > 0.05) {
                currentX += (mouseX - currentX) * 0.08;
                currentY += (mouseY - currentY) * 0.08;

                bgBlobs.forEach((blob, index) => {
                    const depth = (index + 1) * 0.35; // Reduced depth for subtle effect
                    blob.style.transform = `translate3d(${currentX * depth}px, ${currentY * depth}px, 0)`;
                });

                isMoving = false;
            }

            requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
    };

    // Parallax disabled for maximum performance - prioritizing speed over style
    // initAmbientParallax();

    // Reveal Animation removed for better scroll performance - priority: optimization over style
    /*
    let _revealObserver = null;
    ...
    */
    const initRevealAnimation = () => {
        // Obsolete - All elements are now visible by default in CSS
    };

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

    // 5. Admin & News Creation Logic
    let isAuthorized = false;
    const btnCreateNewsSidebar = document.getElementById('btnCreateNewsSidebar');
    const createNewsModal = document.getElementById('createNewsModal');
    const secretCodeModal = document.getElementById('secretCodeModal');
    const secretCodeInput = document.getElementById('secretCodeInput');
    const btnValidateCode = document.getElementById('btnValidateCode');
    const secretErrorMessage = document.getElementById('secretErrorMessage');
    const formNews = document.getElementById('formNews');
    const newsMediaMulti = document.getElementById('newsMediaMulti');
    const mediaPreviewContainer = document.getElementById('mediaPreviewContainer');
    const newsLinkInput = document.getElementById('newsLinkInput');
    const btnAddLink = document.getElementById('btnAddLink');
    const linksPreviewContainer = document.getElementById('linksPreviewContainer');
    const btnCancelCreateNews = document.getElementById('btnCancelCreateNews');

    const CORRECT_CODE = "2217";
    let attachedMedia = []; // Array of {data, type}
    let attachedLinks = []; // Array of strings

    // --- Access Logic ---
    const openSecretModal = () => {
        if (!isAuthorized) {
            secretCodeModal.classList.add('active');
            secretCodeInput.value = '';
            secretErrorMessage.style.display = 'none';
            setTimeout(() => secretCodeInput.focus(), 100);
        }
    };

    document.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
            e.preventDefault();
            openSecretModal();
        }
    });

    btnValidateCode.addEventListener('click', () => {
        if (secretCodeInput.value === CORRECT_CODE) {
            isAuthorized = true;
            secretCodeModal.classList.remove('active');
            btnCreateNewsSidebar.style.display = 'flex';

            // Show admin buttons on existing cards
            document.querySelectorAll('.admin-actions-compact').forEach(el => el.style.display = 'flex');

            console.log("Admin Access Granted");
        } else {
            secretErrorMessage.style.display = 'block';
            secretCodeInput.value = '';
            secretCodeInput.focus();
        }
    });

    secretCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') btnValidateCode.click();
    });

    secretCodeModal.querySelector('.modal-close').addEventListener('click', () => {
        secretCodeModal.classList.remove('active');
    });

    // --- Unseen News Logic ---
    const newsBadge = document.getElementById('newsBadge');

    const getSeenNews = () => JSON.parse(localStorage.getItem('noticiasVistas') || '[]');

    const markNewsAsSeen = (id) => {
        const seen = getSeenNews();
        if (!seen.includes(id)) {
            seen.push(id.toString());
            localStorage.setItem('noticiasVistas', JSON.stringify(seen));
            checkNewNews();
        }
    };

    const checkNewNews = (serverNewsIds = []) => {
        const seen = getSeenNews();

        // Build the list of valid news IDs from server data + static ones
        // Removed dead reference to localStorage 'portal_news' (news now lives on server)
        const allNewsIds = [...serverNewsIds.map(id => id.toString()), 'static_welcome_2026'];

        // Clean up stale IDs from localStorage (from deleted news) to prevent unbounded growth
        if (serverNewsIds.length > 0) {
            const cleanedSeen = seen.filter(id => allNewsIds.includes(id));
            if (cleanedSeen.length !== seen.length) {
                localStorage.setItem('noticiasVistas', JSON.stringify(cleanedSeen));
            }
        }

        const hasUnseen = allNewsIds.some(id => !seen.includes(id));
        if (newsBadge) {
            newsBadge.style.display = hasUnseen ? 'block' : 'none';
        }
    };

    // --- Form Logic ---
    btnCreateNewsSidebar.addEventListener('click', () => {
        formNews.reset();
        attachedMedia = [];
        attachedLinks = [];
        mediaPreviewContainer.innerHTML = '';
        linksPreviewContainer.innerHTML = '';
        document.getElementById('newsId').value = '';
        document.getElementById('newsDate').value = new Date().toISOString().split('T')[0];
        createNewsModal.classList.add('active');
    });

    btnCancelCreateNews.addEventListener('click', () => {
        createNewsModal.classList.remove('active');
    });

    createNewsModal.querySelector('.modal-close').addEventListener('click', () => {
        createNewsModal.classList.remove('active');
    });

    // Media Handling
    newsMediaMulti.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB Limit per file

        files.forEach(file => {
            if (file.size > MAX_FILE_SIZE) {
                alert(`El archivo "${file.name}" es demasiado grande (Máx. 2MB). Redúcelo o usa un formato más comprimido para poder guardarlo.`);
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                const item = { data: event.target.result, type: file.type };
                attachedMedia.push(item);
                renderMediaPreview(item);
            };
            reader.readAsDataURL(file);
        });

        // Reset input to allow re-selecting same file if needed
        e.target.value = '';
    });

    const renderMediaPreview = (item) => {
        const div = document.createElement('div');
        div.style.cssText = 'position:relative; width:60px; height:60px; border-radius:8px; overflow:hidden; border:1px solid #ddd;';

        let el;
        if (item.type.startsWith('image')) {
            el = document.createElement('img');
            el.src = item.data;
        } else {
            el = document.createElement('div');
            el.innerHTML = '<i class="fas fa-video"></i>';
            el.style.cssText = 'display:flex; align-items:center; justify-content:center; width:100%; height:100%; background:#eee;';
        }
        el.style.width = '100%';
        el.style.height = '100%';
        el.style.objectFit = 'cover';

        const remove = document.createElement('button');
        remove.innerHTML = '×';
        remove.style.cssText = 'position:absolute; top:0; right:0; background:rgba(255,0,0,0.7); color:white; border:none; cursor:pointer; width:18px; height:18px; font-size:12px; display:flex; align-items:center; justify-content:center;';
        remove.onclick = (e) => {
            e.preventDefault();
            attachedMedia = attachedMedia.filter(m => m !== item);
            div.remove();
        };

        div.appendChild(el);
        div.appendChild(remove);
        mediaPreviewContainer.appendChild(div);
    };
    // Link Handling
    const newsLinkText = document.getElementById('newsLinkText');
    btnAddLink.addEventListener('click', () => {
        const url = newsLinkInput.value.trim();
        const text = newsLinkText.value.trim() || url; // Fallback to URL if text is empty

        if (url) {
            const linkObj = { url, text };
            // Check if URL is already attached
            const exists = attachedLinks.some(l => (typeof l === 'string' ? l : l.url) === url);

            if (!exists) {
                attachedLinks.push(linkObj);
                renderLinkPreview(linkObj);
                newsLinkInput.value = '';
                newsLinkText.value = '';
            }
        }
    });

    const renderLinkPreview = (linkItem) => {
        const url = typeof linkItem === 'string' ? linkItem : linkItem.url;
        const text = typeof linkItem === 'string' ? linkItem : linkItem.text;

        const div = document.createElement('div');
        div.style.cssText = 'display:flex; align-items:center; justify-content:space-between; background:rgba(0,0,0,0.05); padding:5px 10px; border-radius:6px; font-size:0.8rem;';
        div.innerHTML = `<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:200px;">${text}</span>`;

        const remove = document.createElement('button');
        remove.innerHTML = '<i class="fas fa-trash"></i>';
        remove.style.cssText = 'background:none; border:none; color:#e74c3c; cursor:pointer; font-size:0.8rem;';
        remove.onclick = (e) => {
            e.preventDefault();
            attachedLinks = attachedLinks.filter(l => (typeof l === 'string' ? l : l.url) !== url);
            div.remove();
        };

        div.appendChild(remove);
        linksPreviewContainer.appendChild(div);
    };

    // Save News
    formNews.addEventListener('submit', async (e) => {
        e.preventDefault();

        const newsId = document.getElementById('newsId').value;
        const title = document.getElementById('newsTitle').value;
        const content = document.getElementById('newsContent').value;
        const summary = content.length > 90 ? content.substring(0, 87) + '...' : content;
        const icon = document.getElementById('newsIcon').value;
        const date = document.getElementById('newsDate').value;

        const newNews = {
            id: newsId ? parseInt(newsId) : Date.now(),
            title: title,
            summary: summary,
            content: content,
            date: date,
            icon: icon,
            mediaList: attachedMedia,
            links: attachedLinks
        };

        let savedNews = await getGlobalNews();

        if (newsId) {
            // Edit
            const index = savedNews.findIndex(n => n.id === parseInt(newsId));
            if (index !== -1) savedNews[index] = newNews;
        } else {
            // Create
            savedNews.push(newNews);
        }

        const success = await saveNewsToServer(savedNews);
        if (success) {
            createNewsModal.classList.remove('active');
            formNews.reset();
            attachedMedia = [];
            attachedLinks = [];
            mediaPreviewContainer.innerHTML = '';
            linksPreviewContainer.innerHTML = '';

            loadSavedNews(); // Reload to show changes
            newsSidebar.classList.add('active');
        }
    });

    // 6. Sidebar Logic
    const btnOpenNewsSidebar = document.getElementById('btnOpenNewsSidebar');
    const btnCloseNewsSidebar = document.getElementById('btnCloseNewsSidebar');
    const newsSidebar = document.getElementById('newsSidebar');

    if (btnOpenNewsSidebar && newsSidebar) {
        const newsSidebarOverlay = document.getElementById('newsSidebarOverlay');

        window.closeNewsSidebar = () => {
            newsSidebar.classList.remove('active');
            if (newsSidebarOverlay) newsSidebarOverlay.classList.remove('active');
        };

        btnOpenNewsSidebar.addEventListener('click', (e) => {
            e.stopPropagation();
            newsSidebar.classList.add('active');
            if (newsSidebarOverlay) newsSidebarOverlay.classList.add('active');
        });

        btnCloseNewsSidebar.addEventListener('click', window.closeNewsSidebar);

        if (newsSidebarOverlay) {
            newsSidebarOverlay.addEventListener('click', window.closeNewsSidebar);
        }

        // Cierre al hacer click fuera (fallback preventivo)
        document.addEventListener('click', (e) => {
            if (newsSidebar.classList.contains('active')) {
                const isClickInsideSidebar = newsSidebar.contains(e.target);
                const isClickOnOpenBtn = btnOpenNewsSidebar.contains(e.target);

                if (!isClickInsideSidebar && !isClickOnOpenBtn) {
                    window.closeNewsSidebar();
                }
            }
        });
    }

    // Function to render news inside the sidebar reusing existing modal
    const createNewsCard = (data) => {
        const sidebarContent = document.getElementById('newsSidebarContent');
        const card = document.createElement('div');
        card.className = 'compact-news-card dynamic-card';
        card.setAttribute('data-id', data.id);

        const d = new Date(data.date);
        const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
        const day = d.getUTCDate();
        const formattedDate = `${day} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

        // Feature: use first image as thumb if generic icon is used
        let thumbContent = `<i class="${data.icon || 'fas fa-newspaper'}"></i>`;
        if (data.mediaList && data.mediaList.length > 0) {
            const firstImg = data.mediaList.find(m => m.type.startsWith('image'));
            if (firstImg) {
                thumbContent = `<img src="${firstImg.data}" alt="thumb" style="width:100%; height:100%; border-radius:8px; object-fit:cover;">`;
            }
        }

        card.innerHTML = `
            <div class="admin-actions-compact" style="display: ${isAuthorized ? 'flex' : 'none'};">
                <button class="btn-edit-compact" title="Editar"><i class="fas fa-edit"></i></button>
                <button class="btn-delete-compact" title="Eliminar"><i class="fas fa-trash"></i></button>
            </div>
            <div class="compact-thumb">${thumbContent}</div>
            <div class="compact-info">
                <h4 class="compact-title">${data.title}</h4>
                <span class="compact-date">${formattedDate}</span>
                <p class="compact-desc">${data.summary || data.content}</p>
            </div>
        `;

        // Logic for Admin Buttons
        const btnDelete = card.querySelector('.btn-delete-compact');
        btnDelete.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (confirm('¿Estás seguro de que deseas eliminar esta noticia?')) {
                let savedNews = await getGlobalNews();
                savedNews = savedNews.filter(n => n.id !== data.id);
                const success = await saveNewsToServer(savedNews);
                if (success) {
                    card.remove();
                    checkNewNews();
                }
            }
        });

        const btnEdit = card.querySelector('.btn-edit-compact');
        btnEdit.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('adminModalTitle').innerText = 'Editar Noticia';
            document.getElementById('newsId').value = data.id;
            document.getElementById('newsTitle').value = data.title;
            document.getElementById('newsContent').value = data.content;
            document.getElementById('newsDate').value = data.date;
            document.getElementById('newsIcon').value = data.icon;

            // Load previews for edit
            attachedMedia = data.mediaList || [];
            attachedLinks = data.links || [];

            mediaPreviewContainer.innerHTML = '';
            attachedMedia.forEach(renderMediaPreview);

            linksPreviewContainer.innerHTML = '';
            attachedLinks.forEach(renderLinkPreview);

            createNewsModal.classList.add('active');
        });

        card.addEventListener('click', () => {
            document.getElementById('modalTitle').innerText = data.title;
            document.getElementById('modalDate').innerText = formattedDate;
            document.getElementById('modalBodyText').innerHTML = data.content;

            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = '';
            mediaContainer.style.display = 'none';

            if (data.mediaList && data.mediaList.length > 0) {
                mediaContainer.style.display = 'flex';
                data.mediaList.forEach(item => {
                    if (item.type.startsWith('image')) {
                        const img = document.createElement('img');
                        img.src = item.data;
                        img.style.maxWidth = '100%';
                        img.style.borderRadius = '12px';
                        mediaContainer.appendChild(img);
                    } else if (item.type.startsWith('video')) {
                        const video = document.createElement('video');
                        video.src = item.data;
                        video.controls = true;
                        video.style.maxWidth = '100%';
                        video.style.borderRadius = '12px';
                        mediaContainer.appendChild(video);
                    }
                });
            }

            const linksContainer = document.getElementById('modalLinksContainer');
            linksContainer.innerHTML = '';
            if (data.links && data.links.length > 0) {
                data.links.forEach(linkItem => {
                    const url = typeof linkItem === 'string' ? linkItem : linkItem.url;
                    const text = typeof linkItem === 'string' ? linkItem : linkItem.text;

                    const a = document.createElement('a');
                    a.href = url;
                    a.target = '_blank';
                    a.className = 'app-link';
                    // Use display text if available, otherwise truncate the URL to avoid overflow
                    const label = text || (url.length > 40 ? url.substring(0, 37) + '...' : url);
                    a.innerHTML = `<i class="fas fa-external-link-alt"></i> ${label}`;
                    linksContainer.appendChild(a);
                });
            }

            document.getElementById('newsModal').classList.add('active');
            document.body.style.overflow = 'hidden';
            if (window.closeNewsSidebar) window.closeNewsSidebar();
            markNewsAsSeen(data.id); // Mark as seen on click
        });

        sidebarContent.prepend(card);
    };

    // --- SERVER STORAGE LOGIC ---
    const SERVER_URL = 'api/guardarNoticia.aspx';
    const DATA_URL = 'data/noticias.json';

    const saveNewsToServer = async (allNews) => {
        try {
            const response = await fetch(SERVER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(allNews)
            });
            const result = await response.json();
            if (!result.success) throw new Error(result.message);
            return true;
        } catch (error) {
            console.error('Error saving to server:', error);
            alert('Error al guardar en el servidor: ' + error.message);
            return false;
        }
    };

    const loadSavedNews = async () => {
        try {
            const response = await fetch(DATA_URL + '?t=' + new Date().getTime()); // Avoid cache
            if (!response.ok) throw new Error('Could not load data');
            const savedNews = await response.json();

            // Clear current news from display
            const sidebarContent = document.getElementById('newsSidebarContent');
            if (sidebarContent) sidebarContent.innerHTML = '';

            savedNews.forEach(item => createNewsCard(item));

            // Pass server IDs to checkNewNews so it can clean stale localStorage entries
            const serverIds = savedNews.map(n => n.id);
            checkNewNews(serverIds);
        } catch (error) {
            console.error('Error loading news from server:', error);
        }
    };

    const getGlobalNews = async () => {
        try {
            // Added cache-busting timestamp to prevent working with stale data during save/delete
            const response = await fetch(DATA_URL + '?t=' + new Date().getTime());
            return await response.json();
        } catch {
            return [];
        }
    };
    // ----------------------------

    loadSavedNews();

    // Bind existing static cards inside the sidebar to the modal
    const staticNewsCards = document.querySelectorAll('.compact-news-card');
    staticNewsCards.forEach(card => {
        // Skip dynamically created ones to avoid double listeners
        if (card.classList.contains('dynamic-card')) return;

        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            const date = card.getAttribute('data-date');
            const content = card.getAttribute('data-content');

            document.getElementById('modalTitle').innerText = title;
            document.getElementById('modalDate').innerText = date;
            document.getElementById('modalBodyText').innerHTML = content;

            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = '';
            mediaContainer.classList.remove('active');

            document.getElementById('newsModal').classList.add('active');
            document.body.style.overflow = 'hidden';
            if (window.closeNewsSidebar) window.closeNewsSidebar();

            const staticId = card.getAttribute('data-id');
            if (staticId) markNewsAsSeen(staticId); // Mark static as seen
        });
    });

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

    // Throttled activity events for performance
    let activityTimeout;
    const handleActivity = () => {
        if (activityTimeout) return;
        activityTimeout = setTimeout(() => {
            resetInactivityTimer();
            activityTimeout = null;
        }, 2000); // Only check activity every 2 seconds to save processing power
    };

    activityEvents.forEach(event => {
        document.addEventListener(event, handleActivity, { passive: true });
    });

    // 8. Footer Modals Logic
    const linkPrivacy = document.getElementById('linkPrivacy');
    const linkHelp = document.getElementById('linkHelp');
    const linkContact = document.getElementById('linkContact');

    if (linkPrivacy) {
        linkPrivacy.addEventListener('click', (e) => {
            e.preventDefault();
            modalTitle.innerText = "Política de Privacidad";
            modalDate.innerText = "";
            modalBodyText.innerHTML = `
                <p style="margin-bottom: 10px;">En esta sección puedes consultar la política interna de tratamiento de datos personales de la empresa.</p>
                <p style="margin-bottom: 10px;">Este documento contiene la información relacionada con el manejo, protección y tratamiento de datos personales dentro de la organización.</p>
                <p>Para consultar el documento completo, utiliza el botón disponible a continuación.</p>
            `;

            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = '';
            mediaContainer.style.display = 'none';

            const linksContainer = document.getElementById('modalLinksContainer');
            linksContainer.innerHTML = `
                <a href="https://plastitec-sa.com/img/PL_01_POL%C3%8DTICA_GENERAL_TRATAMIENTO_DE_DATOS_PERSONALES_2024_12.pdf" target="_blank" class="btn-submit-news" style="text-decoration:none; display:inline-flex; width:auto; padding: 12px 24px; margin: 10px auto;">
                    <i class="fas fa-file-pdf" style="margin-right:8px;"></i> Consultar Política de Datos
                </a>
            `;

            newsModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (window.closeNewsSidebar) window.closeNewsSidebar();
        });
    }

    if (linkHelp) {
        linkHelp.addEventListener('click', (e) => {
            e.preventDefault();
            modalTitle.innerText = "Ayuda del Portal";
            modalDate.innerText = "";
            modalBodyText.innerHTML = `
                <p style="margin-bottom: 10px;">Este portal ha sido diseñado como un ecosistema digital para facilitar el acceso a las aplicaciones internas de la empresa.</p>
                <p>Desde este portal podrás:</p>
                <ul style="margin-left: 20px; margin-top: 10px; display: flex; flex-direction: column; gap: 8px; list-style: none;">
                    <li><i class="fas fa-check-circle" style="color: var(--secondary-color-1); margin-right: 8px;"></i> Acceder rápidamente a las aplicaciones corporativas.</li>
                    <li><i class="fas fa-check-circle" style="color: var(--secondary-color-1); margin-right: 8px;"></i> Consultar noticias y avisos importantes.</li>
                    <li><i class="fas fa-check-circle" style="color: var(--secondary-color-1); margin-right: 8px;"></i> Mantenerte informado sobre novedades internas.</li>
                    <li><i class="fas fa-check-circle" style="color: var(--secondary-color-1); margin-right: 8px;"></i> Navegar entre herramientas de uso diario de forma organizada.</li>
                </ul>
                <p style="margin-top: 15px;">Si encuentras algún inconveniente o necesitas apoyo, puedes comunicarte con el área de soporte a través de la sección de contacto.</p>
            `;

            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = '';
            mediaContainer.style.display = 'none';

            const linksContainer = document.getElementById('modalLinksContainer');
            linksContainer.innerHTML = '';

            newsModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (window.closeNewsSidebar) window.closeNewsSidebar();
        });
    }

    if (linkContact) {
        linkContact.addEventListener('click', (e) => {
            e.preventDefault();
            modalTitle.innerText = "Contacto Soporte TI";
            modalDate.innerText = "";
            modalBodyText.innerHTML = `
                <div style="background: rgba(35, 57, 105, 0.05); padding: 25px; border-radius: 12px; margin-bottom: 20px; text-align: center; border: 1px solid rgba(35, 57, 105, 0.1);">
                    <p style="margin-bottom: 8px; font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Extensiones</p>
                    <p style="font-size: 1.8rem; color: var(--primary-color); font-weight: 800; margin-bottom: 20px;">250 - 235</p>
                    
                    <div style="border-top: 1px dashed rgba(35, 57, 105, 0.2); margin: 20px 0;"></div>
                    
                    <p style="margin-bottom: 8px; font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Correo de contacto</p>
                    <p style="color: var(--secondary-color-1); font-weight: 700; font-size: 1.1rem;">soporte.ti@plastitec-sa.com</p>
                </div>
                <p style="margin-bottom: 10px; color: var(--text-main);">El área de soporte TI se encuentra siempre atenta a los casos enviados y al servicio de los usuarios de la empresa.</p>
                <p style="color: var(--text-main);">Si presentas algún inconveniente técnico o necesitas asistencia, no dudes en comunicarte con nosotros.</p>
            `;

            const mediaContainer = document.getElementById('modalMediaContainer');
            mediaContainer.innerHTML = ''; // Limpiamos para evitar manchas visuales
            mediaContainer.style.display = 'none';

            const linksContainer = document.getElementById('modalLinksContainer');
            linksContainer.innerHTML = '';

            newsModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (window.closeNewsSidebar) window.closeNewsSidebar();
        });
    }

    // Initialize timer
    resetInactivityTimer();
});
