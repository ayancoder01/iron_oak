/* ==========================================================================
   IRON & OAK STUDIO - DYNAMIC WEB APPLICATION LAYER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Navigation & Scroll Indicators
    // ==========================================
    const header = document.querySelector('.main-nav');
    const scrollProgress = document.getElementById('scrollProgress');
    const navMenu = document.getElementById('navMenu');
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky Nav & Scroll Progress Update
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        // Dynamic Progress Bar
        const scrollPercent = (scrollTop / docHeight) * 100;
        if (scrollProgress) {
            scrollProgress.style.width = `${scrollPercent}%`;
        }

        // Sticky Header threshold
        if (scrollTop > 50) {
            header.classList.add('sticky-header');
        } else {
            header.classList.remove('sticky-header');
        }
    });

    // Mobile Hamburger Toggle
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Close mobile menu when nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileToggle) mobileToggle.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
        });
    });


    // ==========================================
    // 2. High-Performance GPU-Accelerated Scroll Reveals
    // ==========================================
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once animate is done, unobserve
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12, // Element is 12% visible to trigger
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // ==========================================
    // 3. Stats Counter Animation
    // ==========================================
    const statsSection = document.querySelector('.stats-section');
    const statNums = document.querySelectorAll('.stat-num');
    let counted = false;

    const countUp = () => {
        statNums.forEach(num => {
            const targetVal = parseFloat(num.getAttribute('data-val'));
            const isFloat = targetVal % 1 !== 0;
            let currentVal = 0;
            const duration = 1800; // Total counter duration
            const increment = targetVal / (duration / 16); // 60fps frame time

            const updateCount = () => {
                currentVal += increment;
                if (currentVal >= targetVal) {
                    num.innerText = isFloat ? targetVal.toFixed(1) : Math.floor(targetVal);
                } else {
                    num.innerText = isFloat ? currentVal.toFixed(1) : Math.floor(currentVal);
                    requestAnimationFrame(updateCount);
                }
            };
            updateCount();
        });
    };

    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !counted) {
                counted = true;
                countUp();
            }
        }, { threshold: 0.5 });
        statsObserver.observe(statsSection);
    }


    // ==========================================
    // 4. Interactive Project Estimator Model
    // ==========================================
    const projectTypeInput = document.getElementById('projectType');
    const scaleSlider = document.getElementById('projectScale');
    const scaleValueLabel = document.getElementById('scaleValue');
    const woodRadios = document.getElementsByName('woodType');
    const steelOptionInput = document.getElementById('steelOption');
    
    // Calculated Metric Outputs
    const calcWoodVolLabel = document.getElementById('calcWoodVol');
    const calcSteelWtLabel = document.getElementById('calcSteelWt');
    const estimatedPriceLabel = document.getElementById('estimatedPrice');
    const priceRangeLabel = document.getElementById('priceRange');

    // Estimator Formula Settings
    const getSliderSuffix = (type, val) => {
        if (type === 'staircase') {
            return `${val} stair steps`;
        } else {
            return `${val} feet long`;
        }
    };

    const runEstimatorMath = () => {
        const type = projectTypeInput.value;
        const scaleVal = parseInt(scaleSlider.value);
        
        let woodSelected = 'oak';
        for (const radio of woodRadios) {
            if (radio.checked) {
                woodSelected = radio.value;
                break;
            }
        }
        const steelOption = steelOptionInput.value;

        // Base values setup
        let baseCost = 0;
        let scaleMultiplier = 1;
        let woodFtFactor = 0;
        let steelWtFactor = 0;
        let woodCostMultiplier = 1;
        let metalCostAdd = 0;

        // Category Matrix
        if (type === 'furniture') {
            baseCost = 1800;
            // 8ft is standard baseline table
            scaleMultiplier = scaleVal / 8;
            woodFtFactor = scaleVal * 12.5; // Board Ft of hardwood
            steelWtFactor = 45 + (scaleVal * 4.5); // base metal wt in lbs
            
            // Wood quality pricing multiplier
            if (woodSelected === 'walnut') woodCostMultiplier = 1.45;
            if (woodSelected === 'ash') woodCostMultiplier = 1.15;
            
            // Metal structure finishing add
            if (steelOption === 'powder') metalCostAdd = 150;
            if (steelOption === 'brass') metalCostAdd = 650;
            
        } else if (type === 'staircase') {
            baseCost = 420; // Cost per structural step step
            scaleMultiplier = scaleVal; // Multiplied by number of steps
            woodFtFactor = scaleVal * 4.2; // Small thick steps
            steelWtFactor = scaleVal * 18; // Heavy structural metal spine
            
            if (woodSelected === 'walnut') woodCostMultiplier = 1.35;
            if (woodSelected === 'ash') woodCostMultiplier = 1.1;
            
            if (steelOption === 'powder') metalCostAdd = scaleVal * 25;
            if (steelOption === 'brass') metalCostAdd = scaleVal * 95;
            
        } else if (type === 'commercial') {
            baseCost = 3500;
            scaleMultiplier = scaleVal / 8; // standard 8ft counter baseline
            woodFtFactor = scaleVal * 22; // massive cladding volume
            steelWtFactor = 80 + (scaleVal * 8.5); 
            
            if (woodSelected === 'walnut') woodCostMultiplier = 1.5;
            if (woodSelected === 'ash') woodCostMultiplier = 1.2;
            
            if (steelOption === 'powder') metalCostAdd = 350;
            if (steelOption === 'brass') metalCostAdd = 950;
        }

        // Investment Calculation
        let computedPrice = (baseCost * scaleMultiplier * woodCostMultiplier) + metalCostAdd;
        computedPrice = Math.round(computedPrice / 50) * 50; // Round cleanly to nearest $50

        // Price boundaries for range indication
        const lowerLimit = Math.round((computedPrice * 0.88) / 50) * 50;
        const upperLimit = Math.round((computedPrice * 1.12) / 50) * 50;

        // Upate UI values
        if (scaleValueLabel) {
            scaleValueLabel.innerText = getSliderSuffix(type, scaleVal);
        }
        if (calcWoodVolLabel) {
            calcWoodVolLabel.innerText = Math.round(woodFtFactor * 10) / 10;
        }
        if (calcSteelWtLabel) {
            calcSteelWtLabel.innerText = Math.round(steelWtFactor);
        }
        if (estimatedPriceLabel) {
            estimatedPriceLabel.innerText = computedPrice.toLocaleString('en-US');
        }
        if (priceRangeLabel) {
            priceRangeLabel.innerText = `($${lowerLimit.toLocaleString('en-US')} - $${upperLimit.toLocaleString('en-US')})`;
        }
    };

    // Attach Calculator Event Handlers
    if (projectTypeInput && scaleSlider) {
        projectTypeInput.addEventListener('change', () => {
            // Reconfigure slider min/max metrics on category switch
            const type = projectTypeInput.value;
            if (type === 'staircase') {
                scaleSlider.min = 5;
                scaleSlider.max = 24;
                scaleSlider.value = 12;
            } else {
                scaleSlider.min = 4;
                scaleSlider.max = 16;
                scaleSlider.value = 8;
            }
            runEstimatorMath();
        });

        scaleSlider.addEventListener('input', runEstimatorMath);
        steelOptionInput.addEventListener('change', runEstimatorMath);
        
        woodRadios.forEach(radio => {
            radio.addEventListener('change', runEstimatorMath);
        });

        // Initialize Calculator state
        runEstimatorMath();
    }

    // Lock Selection button handler
    const btnEstimatorLock = document.getElementById('btnEstimatorLock');
    if (btnEstimatorLock) {
        btnEstimatorLock.addEventListener('click', () => {
            const typeText = projectTypeInput.options[projectTypeInput.selectedIndex].text;
            const sizeVal = scaleSlider.value;
            let woodSel = '';
            woodRadios.forEach(radio => { if(radio.checked) woodSel = radio.parentNode.querySelector('.tile-title').innerText; });
            const steelVal = steelOptionInput.options[steelOptionInput.selectedIndex].text;
            
            // Auto fill details form
            const detailsArea = document.getElementById('projectDetails');
            if (detailsArea) {
                detailsArea.value = `I configured a project using the Estimator:\n• Category: ${typeText}\n• Size/Steps: ${sizeVal}\n• Wood Spec: ${woodSel}\n• Steel Option: ${steelVal}\n\nLet's coordinate on structural designs!`;
                
                // Active corresponding scope tag
                const scopeTags = document.querySelectorAll('.scope-tag');
                const projectScopesInput = document.getElementById('projectScopes');
                
                scopeTags.forEach(tag => tag.classList.remove('active'));
                
                let matchingTag = "Bespoke Furniture";
                if (projectTypeInput.value === 'staircase') matchingTag = "Floating Stairs";
                if (projectTypeInput.value === 'commercial') matchingTag = "Commercial Bar/Counter";
                
                scopeTags.forEach(tag => {
                    if (tag.getAttribute('data-tag') === matchingTag) {
                        tag.classList.add('active');
                        if (projectScopesInput) projectScopesInput.value = matchingTag;
                    }
                });
                
                // Scroll down to contact section
                document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }


    // ==========================================
    // 5. Portfolio Category Filter Logic
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active states from other filters
            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const filterCategory = btn.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                if (filterCategory === 'all' || itemCategory === filterCategory) {
                    item.classList.add('show');
                } else {
                    item.classList.remove('show');
                }
            });
        });
    });


    // ==========================================
    // 6. Testimonials Slider / Carousel
    // ==========================================
    const slides = document.querySelectorAll('.testimonial-slide');
    const indicators = document.querySelectorAll('.carousel-indicators .indicator');
    const prevBtn = document.getElementById('prevTestimonial');
    const nextBtn = document.getElementById('nextTestimonial');
    let activeSlideIndex = 0;
    let autoplayTimer = null;

    const showSlide = (index) => {
        // Handle indexing overflow / underflow
        if (index >= slides.length) activeSlideIndex = 0;
        else if (index < 0) activeSlideIndex = slides.length - 1;
        else activeSlideIndex = index;

        // Slide State Toggle
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            indicators[i].classList.remove('active');
        });

        slides[activeSlideIndex].classList.add('active');
        indicators[activeSlideIndex].classList.add('active');
    };

    const startAutoplay = () => {
        autoplayTimer = setInterval(() => {
            showSlide(activeSlideIndex + 1);
        }, 6000); // Shift every 6 seconds
    };

    const resetAutoplay = () => {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            startAutoplay();
        }
    };

    if (slides.length > 0) {
        // Controls
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                showSlide(activeSlideIndex + 1);
                resetAutoplay();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                showSlide(activeSlideIndex - 1);
                resetAutoplay();
            });
        }

        // Indicator dots click
        indicators.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
                resetAutoplay();
            });
        });

        // Initialize Carousel
        startAutoplay();
    }


    // ==========================================
    // 7. Contact Form Scope Tag Selectors
    // ==========================================
    const scopeTags = document.querySelectorAll('.scope-tag');
    const projectScopesInput = document.getElementById('projectScopes');

    scopeTags.forEach(tag => {
        tag.addEventListener('click', () => {
            // Toggle tag selection styling
            tag.classList.toggle('active');
            
            // Generate comma delimited active tag array value
            const activeTags = [];
            scopeTags.forEach(t => {
                if (t.classList.contains('active')) {
                    activeTags.push(t.getAttribute('data-tag'));
                }
            });
            
            if (projectScopesInput) {
                projectScopesInput.value = activeTags.join(', ');
            }
        });
    });


    // ==========================================
    // 8. Creative Form Submission Feedback Simulation
    // ==========================================
    const bookingForm = document.getElementById('projectBookingForm');
    const formSuccessMessage = document.getElementById('formSuccessMessage');

    if (bookingForm && formSuccessMessage) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent standard page refreshes
            
            // Retrieve data details for potential server logs
            const clientName = document.getElementById('clientName').value;
            const clientEmail = document.getElementById('clientEmail').value;
            const scopes = projectScopesInput.value;
            
            console.log(`[Form Submission] Forging new inquiry... Name: ${clientName}, Email: ${clientEmail}, Scope: ${scopes}`);
            
            // Animate primary button loading transition state
            const submitBtn = document.getElementById('btnFormSubmit');
            const originalBtnHtml = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span>Simulating Craftsmans Review...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
            
            setTimeout(() => {
                // Proclaim success panel overlay
                formSuccessMessage.style.display = 'flex';
                
                // Clear input contents
                bookingForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }, 1500);
        });
    }

    // Newsletter Form Submission Logic
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterSuccess = document.getElementById('newsletterSuccess');

    if (newsletterForm && newsletterSuccess) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailVal = newsletterForm.querySelector('.newsletter-input').value;
            console.log(`[Newsletter Subscription] Welcoming: ${emailVal}`);
            
            newsletterSuccess.style.display = 'block';
            newsletterForm.reset();
            
            setTimeout(() => {
                newsletterSuccess.style.display = 'none';
            }, 4000);
        });
    }
});
